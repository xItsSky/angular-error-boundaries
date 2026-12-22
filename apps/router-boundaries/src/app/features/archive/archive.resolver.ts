import { ResolveFn } from '@angular/router';

export const archiveResolver: ResolveFn<unknown> = () => {
  throw new Error('Unable to resolve archive');
};
