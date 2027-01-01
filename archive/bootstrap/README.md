# Original Discord bootstrap

These two historical utilities predate automatic command registration. They are preserved for code review and [offline tests](test/setup.test.mjs). The [current setup guide](../../docs/setup.md) supersedes them.

The original setup utility writes identifying configuration to the current directory. Keep that file private. The registration utility can change commands on a live server. The tests use a temporary directory and intercept network calls. Neither utility is imported by the Worker or the deployment job.
