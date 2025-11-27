export type DistanceMetric = 'euclidean' | 'manhattan';

export interface DataPoint {
  features: number[];
  label?: string;
  [key: string]: any;
}

export class KNN {
  private k: number;
  private data: DataPoint[];
  private metric: DistanceMetric;

  constructor(k: number = 5, metric: DistanceMetric = 'euclidean') {
    this.k = k;
    this.data = [];
    this.metric = metric;
  }

  train(data: DataPoint[]) {
    this.data = data;
  }

  private calculateDistance(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error('Feature vectors must have the same length');
    }

    if (this.metric === 'manhattan') {
      return a.reduce((sum, val, i) => sum + Math.abs(val - b[i]), 0);
    }

    // Default to Euclidean
    return Math.sqrt(
      a.reduce((sum, val, i) => sum + Math.pow(val - b[i], 2), 0)
    );
  }

  predict(features: number[]): { neighbors: DataPoint[]; prediction: string | null } {
    if (this.data.length === 0) {
      throw new Error('Model not trained. Call train() first.');
    }

    const distances = this.data.map(point => ({
      point,
      distance: this.calculateDistance(features, point.features),
    }));

    distances.sort((a, b) => a.distance - b.distance);

    const kNearest = distances.slice(0, this.k).map(d => d.point);

    // Majority vote for classification (if labels exist)
    const votes: Record<string, number> = {};
    let maxVotes = 0;
    let prediction: string | null = null;

    for (const neighbor of kNearest) {
      if (neighbor.label) {
        votes[neighbor.label] = (votes[neighbor.label] || 0) + 1;
        if (votes[neighbor.label] > maxVotes) {
          maxVotes = votes[neighbor.label];
          prediction = neighbor.label;
        }
      }
    }

    return {
      neighbors: kNearest,
      prediction,
    };
  }
}
