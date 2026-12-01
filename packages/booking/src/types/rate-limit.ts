export interface RateLimitRule {
  readonly windowSeconds: number;
  readonly max: number;
}
