import { KNN, DataPoint } from '../src/utils/algorithms/knn';
import { logger } from '../src/utils/logger';

const testKNN = () => {
    console.log('Testing KNN Algorithm...');

    const knn = new KNN(3, 'euclidean');

    // Training data: [Size, Weight] -> Label
    const trainData: DataPoint[] = [
        { features: [1, 1], label: 'Small' },
        { features: [1, 2], label: 'Small' },
        { features: [2, 1], label: 'Small' },
        { features: [5, 5], label: 'Medium' },
        { features: [5, 6], label: 'Medium' },
        { features: [6, 5], label: 'Medium' },
        { features: [10, 10], label: 'Large' },
        { features: [10, 11], label: 'Large' },
        { features: [11, 10], label: 'Large' },
    ];

    knn.train(trainData);

    // Test cases
    const testCases = [
        { input: [1.5, 1.5], expected: 'Small' },
        { input: [5.5, 5.5], expected: 'Medium' },
        { input: [10.5, 10.5], expected: 'Large' },
    ];

    let passed = 0;

    testCases.forEach((test, index) => {
        const result = knn.predict(test.input);
        console.log(`Test Case ${index + 1}: Input [${test.input}] -> Predicted: ${result.prediction}, Expected: ${test.expected}`);

        if (result.prediction === test.expected) {
            passed++;
        } else {
            console.error(`FAILED: Expected ${test.expected}, got ${result.prediction}`);
        }
    });

    console.log(`\nResult: ${passed}/${testCases.length} passed.`);

    if (passed === testCases.length) {
        console.log('✅ KNN Algorithm Verification Passed');
        process.exit(0);
    } else {
        console.error('❌ KNN Algorithm Verification Failed');
        process.exit(1);
    }
};

testKNN();
