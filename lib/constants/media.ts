// How-to videos are stored in a private S3 bucket (ap-east-1) and served
// through CloudFront: files under /howto/v1/ are immutable and cached for a
// year, so a changed video gets a new version folder rather than an overwrite.
export const MEDIA_ORIGIN = "https://d30idga8zqltsa.cloudfront.net";
export const HOWTO_VIDEO_BASE = `${MEDIA_ORIGIN}/howto/v1`;
