import mongoose from 'mongoose';
import { Topic } from '../models/Topic';
import { config } from '../config';

const topics = [
  {
    name: 'Introduction to AdaptiLearn',
    slug: 'intro-adaptlearn',
    description: 'Learn how AdaptiLearn works and how to get the most out of your adaptive learning experience.',
    domain: 'General',
    difficulty: 1,
    estimatedHours: 0.5,
    prerequisites: [],
    concepts: [
      {
        conceptId: 'adaptive-learning',
        name: 'Adaptive Learning',
        description: 'Understanding how the system adapts to your level',
        order: 1,
      },
      {
        conceptId: 'knowledge-assessment',
        name: 'Knowledge Assessment',
        description: 'How the system determines your understanding',
        order: 2,
      },
      {
        conceptId: 'socratic-mode',
        name: 'Socratic Dialogue',
        description: 'Learning through guided discovery',
        order: 3,
      },
    ],
    assessmentKeywords: {
      beginner: ['what', 'how', 'explain', 'simple', 'basic'],
      intermediate: ['why', 'compare', 'difference', 'relationship'],
      advanced: ['optimize', 'implement', 'architecture', 'design'],
    },
    isActive: true,
  },
  {
    name: 'Quantum Basics',
    slug: 'quantum-basics',
    description: 'Introduction to quantum mechanics fundamentals including wave-particle duality, superposition, and the measurement problem.',
    domain: 'Physics',
    difficulty: 3,
    estimatedHours: 8,
    prerequisites: [],
    concepts: [
      {
        conceptId: 'wave-particle-duality',
        name: 'Wave-Particle Duality',
        description: 'Understanding how particles exhibit both wave and particle properties',
        order: 1,
      },
      {
        conceptId: 'superposition',
        name: 'Quantum Superposition',
        description: 'How quantum systems exist in multiple states simultaneously',
        order: 2,
      },
      {
        conceptId: 'measurement-problem',
        name: 'Measurement Problem',
        description: 'The role of observation in quantum mechanics',
        order: 3,
      },
      {
        conceptId: 'uncertainty-principle',
        name: 'Heisenberg Uncertainty Principle',
        description: 'Fundamental limits on measurement precision',
        order: 4,
      },
    ],
    assessmentKeywords: {
      beginner: ['particle', 'wave', 'small', 'weird', 'both', 'atom', 'electron'],
      intermediate: ['wave function', 'probability', 'collapse', 'Heisenberg', 'quantum state', 'interference'],
      advanced: ['Hilbert space', 'eigenstate', 'observable', 'commutator', 'Schrödinger equation', 'decoherence'],
    },
    isActive: true,
  },
  {
    name: 'Quantum Entanglement',
    slug: 'quantum-entanglement',
    description: 'Understanding quantum correlations, EPR paradox, and non-locality.',
    domain: 'Physics',
    difficulty: 5,
    estimatedHours: 6,
    prerequisites: [],
    concepts: [
      {
        conceptId: 'epr-paradox',
        name: 'EPR Paradox',
        description: 'Einstein-Podolsky-Rosen thought experiment',
        order: 1,
      },
      {
        conceptId: 'bell-inequalities',
        name: 'Bell Inequalities',
        description: 'Mathematical proof of quantum non-locality',
        order: 2,
      },
      {
        conceptId: 'non-locality',
        name: 'Quantum Non-locality',
        description: 'Instantaneous correlations across space',
        order: 3,
      },
      {
        conceptId: 'quantum-teleportation',
        name: 'Quantum Teleportation',
        description: 'Transferring quantum states using entanglement',
        order: 4,
      },
    ],
    assessmentKeywords: {
      beginner: ['connected', 'spooky', 'distance', 'pair', 'linked'],
      intermediate: ['correlation', 'measurement', 'EPR', 'Bell', 'non-local'],
      advanced: ['tensor product', 'separable', 'CHSH inequality', 'quantum channel', 'fidelity'],
    },
    isActive: true,
  },
  {
    name: 'Options Fundamentals',
    slug: 'options-fundamentals',
    description: 'Introduction to options contracts, calls, puts, and basic options strategies.',
    domain: 'Finance',
    difficulty: 3,
    estimatedHours: 10,
    prerequisites: [],
    concepts: [
      {
        conceptId: 'call-options',
        name: 'Call Options',
        description: 'Right to buy an asset at a specified price',
        order: 1,
      },
      {
        conceptId: 'put-options',
        name: 'Put Options',
        description: 'Right to sell an asset at a specified price',
        order: 2,
      },
      {
        conceptId: 'strike-price',
        name: 'Strike Price',
        description: 'The predetermined price in an options contract',
        order: 3,
      },
      {
        conceptId: 'intrinsic-time-value',
        name: 'Intrinsic vs Time Value',
        description: 'Components of option pricing',
        order: 4,
      },
    ],
    assessmentKeywords: {
      beginner: ['bet', 'insurance', 'right', 'choice', 'buy', 'sell', 'stock'],
      intermediate: ['premium', 'strike', 'expiry', 'in-the-money', 'out-of-the-money', 'exercise'],
      advanced: ['Greeks', 'volatility surface', 'Black-Scholes', 'risk-neutral', 'implied volatility'],
    },
    isActive: true,
  },
  {
    name: 'Options Pricing',
    slug: 'options-pricing',
    description: 'How options are valued using Black-Scholes model, binomial trees, and the Greeks.',
    domain: 'Finance',
    difficulty: 6,
    estimatedHours: 12,
    prerequisites: [],
    concepts: [
      {
        conceptId: 'black-scholes',
        name: 'Black-Scholes Model',
        description: 'Mathematical model for pricing European options',
        order: 1,
      },
      {
        conceptId: 'binomial-trees',
        name: 'Binomial Trees',
        description: 'Discrete-time model for option pricing',
        order: 2,
      },
      {
        conceptId: 'implied-volatility',
        name: 'Implied Volatility',
        description: 'Market expectation of future volatility',
        order: 3,
      },
      {
        conceptId: 'greeks',
        name: 'The Greeks',
        description: 'Delta, Gamma, Theta, Vega, and Rho',
        order: 4,
      },
    ],
    assessmentKeywords: {
      beginner: ['price', 'value', 'calculate', 'worth', 'cost'],
      intermediate: ['volatility', 'time decay', 'delta', 'probability', 'risk-free rate'],
      advanced: ['stochastic calculus', 'Ito lemma', 'risk-neutral measure', 'martingale', 'PDE'],
    },
    isActive: true,
  },
  {
    name: 'Machine Learning Basics',
    slug: 'ml-basics',
    description: 'Introduction to machine learning concepts, supervised and unsupervised learning.',
    domain: 'Machine Learning',
    difficulty: 4,
    estimatedHours: 15,
    prerequisites: [],
    concepts: [
      {
        conceptId: 'supervised-learning',
        name: 'Supervised Learning',
        description: 'Learning from labeled data',
        order: 1,
      },
      {
        conceptId: 'unsupervised-learning',
        name: 'Unsupervised Learning',
        description: 'Finding patterns in unlabeled data',
        order: 2,
      },
      {
        conceptId: 'overfitting',
        name: 'Overfitting and Regularization',
        description: 'Balancing model complexity and generalization',
        order: 3,
      },
      {
        conceptId: 'evaluation-metrics',
        name: 'Evaluation Metrics',
        description: 'Measuring model performance',
        order: 4,
      },
    ],
    assessmentKeywords: {
      beginner: ['learn', 'predict', 'pattern', 'data', 'computer', 'train'],
      intermediate: ['algorithm', 'model', 'accuracy', 'classification', 'regression', 'features'],
      advanced: ['gradient descent', 'loss function', 'hyperparameter', 'cross-validation', 'bias-variance'],
    },
    isActive: true,
  },
];

export const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seed...');

    await Topic.deleteMany({});
    console.log('🗑️  Cleared existing topics');

    const createdTopics = await Topic.insertMany(topics);
    console.log(`✅ Created ${createdTopics.length} topics`);

    const quantumBasics = createdTopics.find(t => t.slug === 'quantum-basics');
    const optionsFundamentals = createdTopics.find(t => t.slug === 'options-fundamentals');

    if (quantumBasics) {
      await Topic.findOneAndUpdate(
        { slug: 'quantum-entanglement' },
        { $set: { prerequisites: [quantumBasics._id] } }
      );
      console.log('✅ Set prerequisites for Quantum Entanglement');
    }

    if (optionsFundamentals) {
      await Topic.findOneAndUpdate(
        { slug: 'options-pricing' },
        { $set: { prerequisites: [optionsFundamentals._id] } }
      );
      console.log('✅ Set prerequisites for Options Pricing');
    }

    console.log('🎉 Database seeded successfully!');
    return { success: true, count: createdTopics.length };
  } catch (error) {
    console.error('❌ Seed error:', error);
    throw error;
  }
};

// Run seed if executed directly
if (require.main === module) {
  const mongoose = require('mongoose');
  const { config } = require('../config');
  
  mongoose.connect(config.mongodb.uri)
    .then(() => {
      console.log('✅ Connected to MongoDB');
      return seedDatabase();
    })
    .then(() => {
      process.exit(0);
    })
    .catch((error: any) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}
