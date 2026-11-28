import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
// concurrency is passed on the command line (--concurrency=$(nproc)) so the
// same config works on a 2-core laptop and on a 4-core GitHub-hosted runner.
