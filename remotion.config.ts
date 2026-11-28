import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
// GitHub-hosted public runners expose 4 vCPU / 16 GB — one worker per core.
Config.setConcurrency(4);
