"""AWS CDK Stack for Sahay.AI — Cold-Wave & Winter Relief Assistant."""

from __future__ import annotations

import os
from pathlib import Path

from aws_cdk import (
    CfnOutput,
    Duration,
    RemovalPolicy,
    Stack,
    aws_apigatewayv2 as apigwv2,
    aws_apigatewayv2_integrations as apigwv2_integrations,
    aws_dynamodb as dynamodb,
    aws_events as events,
    aws_events_targets as targets,
    aws_iam as iam,
    aws_lambda as lambda_,
    aws_s3 as s3,
    aws_s3_deployment as s3_deployment,
    aws_stepfunctions as sfn,
    aws_stepfunctions_tasks as tasks,
)
from constructs import Construct


class SahayWinterStack(Stack):
    """Phase 1 serverless backend stack for Sahay.AI in ap-southeast-2."""

    def __init__(self, scope: Construct, construct_id: str, **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)

        gemini_api_key = os.environ.get("GEMINI_API_KEY", "").strip()
        if not gemini_api_key:
            raise ValueError(
                "GEMINI_API_KEY environment variable is empty or unset. "
                "Set GEMINI_API_KEY before synthesizing or deploying SahayWinterStack."
            )

        lambdas_dir = str(Path(__file__).resolve().parent / "lambdas")
        lambda_code = lambda_.Code.from_asset(lambdas_dir)

        # 1. S3 Bucket for uploaded citizen documents
        uploads_bucket = s3.Bucket(
            self,
            "SahayWinterUploads",
            event_bridge_enabled=True,
            removal_policy=RemovalPolicy.DESTROY,
            auto_delete_objects=True,
            cors=[
                s3.CorsRule(
                    allowed_origins=["*"],
                    allowed_methods=[
                        s3.HttpMethods.PUT,
                        s3.HttpMethods.GET,
                        s3.HttpMethods.HEAD,
                    ],
                    allowed_headers=["*"],
                    exposed_headers=["ETag"],
                )
            ],
        )

        # 2. DynamoDB Table for job state & matched relief schemes
        jobs_table = dynamodb.Table(
            self,
            "SahayWinterJobs",
            partition_key=dynamodb.Attribute(
                name="job_id",
                type=dynamodb.AttributeType.STRING,
            ),
            billing_mode=dynamodb.BillingMode.PAY_PER_REQUEST,
            removal_policy=RemovalPolicy.DESTROY,
        )

        # 3. Lambda Functions (Python 3.12, stdlib + boto3 only)
        upload_url_fn = lambda_.Function(
            self,
            "UploadUrlFn",
            runtime=lambda_.Runtime.PYTHON_3_12,
            handler="upload_url.handler",
            code=lambda_code,
            timeout=Duration.seconds(15),
            memory_size=256,
            environment={
                "JOBS_TABLE_NAME": jobs_table.table_name,
                "UPLOADS_BUCKET_NAME": uploads_bucket.bucket_name,
            },
        )
        jobs_table.grant_write_data(upload_url_fn)
        uploads_bucket.grant_put(upload_url_fn)

        status_fn = lambda_.Function(
            self,
            "StatusFn",
            runtime=lambda_.Runtime.PYTHON_3_12,
            handler="status.handler",
            code=lambda_code,
            timeout=Duration.seconds(15),
            memory_size=256,
            environment={
                "JOBS_TABLE_NAME": jobs_table.table_name,
            },
        )
        jobs_table.grant_read_data(status_fn)

        audio_guide_fn = lambda_.Function(
            self,
            "AudioGuideFn",
            runtime=lambda_.Runtime.PYTHON_3_12,
            handler="audio_guide.handler",
            code=lambda_code,
            timeout=Duration.seconds(20),
            memory_size=256,
        )
        audio_guide_fn.add_to_role_policy(
            iam.PolicyStatement(
                actions=["polly:SynthesizeSpeech"],
                resources=["*"],
            )
        )

        doc_parser_fn = lambda_.Function(
            self,
            "DocParserFn",
            runtime=lambda_.Runtime.PYTHON_3_12,
            handler="doc_parser.handler",
            code=lambda_code,
            timeout=Duration.seconds(90),
            memory_size=512,
            environment={
                "JOBS_TABLE_NAME": jobs_table.table_name,
                "GEMINI_API_KEY": gemini_api_key,
            },
        )
        jobs_table.grant_read_write_data(doc_parser_fn)
        uploads_bucket.grant_read(doc_parser_fn)

        scheme_matcher_fn = lambda_.Function(
            self,
            "SchemeMatcherFn",
            runtime=lambda_.Runtime.PYTHON_3_12,
            handler="scheme_matcher.handler",
            code=lambda_code,
            timeout=Duration.seconds(90),
            memory_size=512,
            environment={
                "JOBS_TABLE_NAME": jobs_table.table_name,
                "GEMINI_API_KEY": gemini_api_key,
            },
        )
        jobs_table.grant_read_write_data(scheme_matcher_fn)

        mark_failed_fn = lambda_.Function(
            self,
            "MarkFailedFn",
            runtime=lambda_.Runtime.PYTHON_3_12,
            handler="mark_failed.handler",
            code=lambda_code,
            timeout=Duration.seconds(15),
            memory_size=256,
            environment={
                "JOBS_TABLE_NAME": jobs_table.table_name,
            },
        )
        jobs_table.grant_read_write_data(mark_failed_fn)

        # 4. Step Functions Workflow (DocParserFn -> SchemeMatcherFn, Catch -> MarkFailedFn)
        mark_failed_task = tasks.LambdaInvoke(
            self,
            "MarkFailedTask",
            lambda_function=mark_failed_fn,
            payload_response_only=True,
        )

        doc_parser_task = tasks.LambdaInvoke(
            self,
            "DocParserTask",
            lambda_function=doc_parser_fn,
            payload_response_only=True,
        )
        doc_parser_task.add_catch(
            mark_failed_task,
            errors=["States.ALL"],
            result_path="$.error",
        )

        scheme_matcher_task = tasks.LambdaInvoke(
            self,
            "SchemeMatcherTask",
            lambda_function=scheme_matcher_fn,
            payload_response_only=True,
        )
        scheme_matcher_task.add_catch(
            mark_failed_task,
            errors=["States.ALL"],
            result_path="$.error",
        )

        workflow_definition = doc_parser_task.next(scheme_matcher_task)
        state_machine = sfn.StateMachine(
            self,
            "SahayWorkflowStateMachine",
            definition_body=sfn.DefinitionBody.from_chainable(workflow_definition),
            timeout=Duration.minutes(5),
        )

        # 5. EventBridge Rule for S3 Object Created under uploads/
        events.Rule(
            self,
            "SahayUploadCreatedRule",
            event_pattern=events.EventPattern(
                source=["aws.s3"],
                detail_type=["Object Created"],
                detail={
                    "bucket": {"name": [uploads_bucket.bucket_name]},
                    "object": {"key": events.Match.prefix("uploads/")},
                },
            ),
            targets=[targets.SfnStateMachine(state_machine)],
        )

        # 6. HTTP API v2 with CORS & Routes
        http_api = apigwv2.HttpApi(
            self,
            "SahayHttpApi",
            cors_preflight=apigwv2.CorsPreflightOptions(
                allow_origins=["*"],
                allow_methods=[
                    apigwv2.CorsHttpMethod.GET,
                    apigwv2.CorsHttpMethod.POST,
                    apigwv2.CorsHttpMethod.OPTIONS,
                ],
                allow_headers=["*"],
            ),
        )

        http_api.add_routes(
            path="/upload-url",
            methods=[apigwv2.HttpMethod.POST],
            integration=apigwv2_integrations.HttpLambdaIntegration(
                "UploadUrlIntegration", upload_url_fn
            ),
        )
        http_api.add_routes(
            path="/status/{job_id}",
            methods=[apigwv2.HttpMethod.GET],
            integration=apigwv2_integrations.HttpLambdaIntegration(
                "StatusIntegration", status_fn
            ),
        )
        http_api.add_routes(
            path="/speak",
            methods=[apigwv2.HttpMethod.POST],
            integration=apigwv2_integrations.HttpLambdaIntegration(
                "AudioGuideIntegration", audio_guide_fn
            ),
        )

        # 7. Frontend Static Hosting (Private S3 + Lambda Function URL over HTTPS)
        frontend_bucket = s3.Bucket(
            self,
            "SahayFrontendBucket",
            block_public_access=s3.BlockPublicAccess.BLOCK_ALL,
            encryption=s3.BucketEncryption.S3_MANAGED,
            enforce_ssl=True,
            removal_policy=RemovalPolicy.DESTROY,
            auto_delete_objects=True,
        )

        frontend_dist_dir = str(
            Path(__file__).resolve().parent.parent / "frontend" / "dist"
        )
        s3_deployment.BucketDeployment(
            self,
            "SahayFrontendDeployment",
            sources=[s3_deployment.Source.asset(frontend_dist_dir)],
            destination_bucket=frontend_bucket,
        )

        frontend_host_fn = lambda_.Function(
            self,
            "FrontendHostFn",
            runtime=lambda_.Runtime.PYTHON_3_12,
            handler="frontend_host.handler",
            code=lambda_code,
            timeout=Duration.seconds(10),
            memory_size=256,
            environment={
                "FRONTEND_BUCKET_NAME": frontend_bucket.bucket_name,
            },
        )
        frontend_bucket.grant_read(frontend_host_fn)

        frontend_url = frontend_host_fn.add_function_url(
            auth_type=lambda_.FunctionUrlAuthType.NONE,
        )

        # 8. Stack Outputs
        CfnOutput(
            self,
            "ApiEndpointUrl",
            value=http_api.api_endpoint,
            description="HTTP API v2 endpoint URL for Sahay.AI",
        )
        CfnOutput(
            self,
            "UploadsBucketName",
            value=uploads_bucket.bucket_name,
            description="S3 bucket for citizen document uploads",
        )
        CfnOutput(
            self,
            "JobsTableName",
            value=jobs_table.table_name,
            description="DynamoDB table for Sahay.AI job state",
        )
        CfnOutput(
            self,
            "FrontendUrl",
            value=frontend_url.url,
            description="Lambda Function URL (HTTPS) for Sahay.AI frontend",
        )
