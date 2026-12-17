#!/usr/bin/env python3
"""CDK entrypoint for Sahay.AI Phase 1 backend."""

import os

import aws_cdk as cdk

from sahay_winter_stack import SahayWinterStack

app = cdk.App()

SahayWinterStack(
    app,
    "SahayWinterStack",
    env=cdk.Environment(
        account=os.environ.get("CDK_DEFAULT_ACCOUNT"),
        region="ap-southeast-2",
    ),
)

app.synth()
