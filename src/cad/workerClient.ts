import { CadResponse, LampParams } from '../ui/types';

export class CadWorkerClient {
  private worker: Worker;

  constructor() {
    this.worker = new Worker(new URL('../worker/cad.worker.ts', import.meta.url), { type: 'module' });
  }

  generate(params: LampParams): Promise<CadResponse> {
    return new Promise((resolve) => {
      const handler = (event: MessageEvent<CadResponse>) => {
        this.worker.removeEventListener('message', handler);
        resolve(event.data);
      };
      this.worker.addEventListener('message', handler);
      this.worker.postMessage(params);
    });
  }

  dispose() {
    this.worker.terminate();
  }
}
