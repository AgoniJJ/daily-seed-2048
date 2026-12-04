declare module '@devvit/web/client' {
  export interface Context {
    username?: string;
    userId?: string;
    postId?: string;
    subredditName?: string;
  }
  export const context: Context;
  export function showToast(message: string): void;
}
