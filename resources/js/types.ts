// Re-export types from the .d.ts file for easier importing
export * from './types/index.d';

// Page props interface
export interface PageProps {
  auth?: {
    user: {
      id: number;
      name: string;
      email: string;
      role?: string;
    }
  }
}
