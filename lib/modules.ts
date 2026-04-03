import { Sigma, Triangle, TrendingUp, GitMerge, Shapes, Grid3X3 } from 'lucide-react';

export interface Lesson {
  id: number;
  title: string;
  videoId: string;
  duration: string;
  description: string;
}

export interface ModuleData {
  id: string;
  title: string;
  description: string;
  icon: any;
  totalLessons: number;
  domainKey: string;
  color?: string;
  lessons: Lesson[];
}

export const MODULES: ModuleData[] = [
  {
    id: "01",
    title: "Foundational Algebra",
    description: "The bedrock of mathematical reasoning and symbolic logic.",
    icon: Sigma,
    totalLessons: 7,
    domainKey: "Algebra",
    lessons: [
      { id: 1, title: 'Variables and Expressions', videoId: 'vDqOoI-4Z6M', duration: '10:15', description: 'Understanding how letters represent numbers in mathematical statements.' },
      { id: 2, title: 'Solving Linear Equations', videoId: 'L0_K_xXDM_E', duration: '15:30', description: 'Step-by-step techniques for isolating variables in equations.' },
      { id: 3, title: 'Graphing Linear Functions', videoId: 'm6_A8C6_A8C', duration: '12:45', description: 'Visualizing equations on the Cartesian plane.' },
      { id: 4, title: 'Systems of Equations', videoId: 'fL_K_xXDM_E', duration: '18:20', description: 'Finding the intersection of multiple linear relationships.' },
      { id: 5, title: 'Polynomials and Factoring', videoId: 'NB7WuqWzDhw', duration: '14:10', description: 'Breaking down complex expressions into simpler components.' },
      { id: 6, title: 'Quadratic Equations', videoId: 'NB7WuqWzDhw', duration: '16:50', description: 'Solving equations of the second degree using various methods.' },
       { id: 1, title: 'Variables and Expressions', videoId: 'vDqOoI-4Z6M', duration: '10:15', description: 'Understanding how letters represent numbers in mathematical statements.' },
    ]
  },
  {
    id: "02",
    title: "Trigonometric Functions",
    description: "Exploring periodic relationships and circular motion.",
    icon: Triangle,
    totalLessons: 6,
    domainKey: "Trigonometry",
    lessons: [
      { id: 1, title: 'The Unit Circle', videoId: '1m9p9z9z9z9', duration: '12:45', description: 'The foundation of trigonometric ratios on a unit radius circle.' },
      { id: 2, title: 'Sine and Cosine Graphs', videoId: 'NB7WuqWzDhw', duration: '15:20', description: 'Visualizing periodic wave functions.' },
      { id: 3, title: 'Trigonometric Identities', videoId: 'NB7WuqWzDhw', duration: '18:10', description: 'Fundamental relationships between trig functions.' },
      { id: 4, title: 'Inverse Trig Functions', videoId: 'NB7WuqWzDhw', duration: '14:30', description: 'Finding angles from known ratios.' },
      { id: 5, title: 'Law of Sines and Cosines', videoId: 'NB7WuqWzDhw', duration: '16:40', description: 'Solving non-right triangles.' },
      { id: 6, title: 'Polar Coordinates', videoId: 'NB7WuqWzDhw', duration: '13:50', description: 'An alternative way to represent points in space.' },
    ]
  },
  {
    id: "03",
    title: "Differential Calculus",
    description: "Mastering the language of change and rates of flow.",
    icon: TrendingUp,
    totalLessons: 6,
    domainKey: "Calculus",
    color: "red",
    lessons: [
      { id: 1, title: 'Limits and Continuity', videoId: 'NB7WuqWzDhw', duration: '12:45', description: 'Introduction to the fundamental concept of approaching a value.' },
      { id: 2, title: 'The Derivative Definition', videoId: 'NB7WuqWzDhw', duration: '18:20', description: 'Transitioning from average to instantaneous velocity.' },
      { id: 3, title: 'Power and Product Rules', videoId: 'NB7WuqWzDhw', duration: '15:10', description: 'Efficient techniques for basic differentiation.' },
      { id: 4, title: 'The Chain Rule', videoId: 'NB7WuqWzDhw', duration: '14:30', description: 'Differentiating composite functions.' },
      { id: 5, title: 'Implicit Differentiation', videoId: 'NB7WuqWzDhw', duration: '16:20', description: 'Handling equations where y is not explicitly defined.' },
      { id: 6, title: 'Optimization Problems', videoId: 'NB7WuqWzDhw', duration: '19:45', description: 'Using derivatives to find maximum and minimum values.' },
    ]
  },
  {
    id: "04",
    title: "Integral Calculus",
    description: "The accumulation of quantities and finding areas under curves.",
    icon: GitMerge,
    totalLessons: 6,
    domainKey: "Calculus",
    lessons: [
      { id: 1, title: 'Antiderivatives', videoId: 'NB7WuqWzDhw', duration: '12:45', description: 'Reversing the process of differentiation.' },
      { id: 2, title: 'Riemann Sums', videoId: 'NB7WuqWzDhw', duration: '15:20', description: 'Approximating area using rectangles.' },
      { id: 3, title: 'Definite Integrals', videoId: 'NB7WuqWzDhw', duration: '18:10', description: 'The fundamental theorem of calculus.' },
      { id: 4, title: 'Integration by Substitution', videoId: 'NB7WuqWzDhw', duration: '14:30', description: 'The inverse of the chain rule.' },
      { id: 5, title: 'Integration by Parts', videoId: 'NB7WuqWzDhw', duration: '16:40', description: 'The inverse of the product rule.' },
      { id: 6, title: 'Volumes of Revolution', videoId: 'NB7WuqWzDhw', duration: '19:50', description: 'Calculating 3D volumes using integration.' },
    ]
  },
  {
    id: "05",
    title: "Euclidean Geometry",
    description: "The logical structure of space, points, and planes.",
    icon: Shapes,
    totalLessons: 6,
    domainKey: "Geometry",
    lessons: [
      { id: 1, title: 'Points, Lines, and Planes', videoId: 'NB7WuqWzDhw', duration: '10:45', description: 'The basic building blocks of geometry.' },
      { id: 2, title: 'Angle Relationships', videoId: 'NB7WuqWzDhw', duration: '12:20', description: 'Vertical, complementary, and supplementary angles.' },
      { id: 3, title: 'Triangle Congruence', videoId: 'NB7WuqWzDhw', duration: '15:10', description: 'Proving triangles are identical.' },
      { id: 4, title: 'Parallel Lines and Transversals', videoId: 'NB7WuqWzDhw', duration: '14:30', description: 'Special angles formed by parallel lines.' },
      { id: 5, title: 'Quadrilaterals', videoId: 'NB7WuqWzDhw', duration: '16:20', description: 'Properties of four-sided polygons.' },
      { id: 6, title: 'Circle Theorems', videoId: 'NB7WuqWzDhw', duration: '18:50', description: 'Angles and segments in circles.' },
    ]
  },
  {
    id: "06",
    title: "Matrix Algebra",
    description: "Linear transformations and multidimensional systems.",
    icon: Grid3X3,
    totalLessons: 6,
    domainKey: "Algebra",
    lessons: [
      { id: 1, title: 'Matrix Operations', videoId: 'NB7WuqWzDhw', duration: '12:45', description: 'Addition, subtraction, and scalar multiplication.' },
      { id: 2, title: 'Matrix Multiplication', videoId: 'NB7WuqWzDhw', duration: '15:20', description: 'The dot product of rows and columns.' },
      { id: 3, title: 'Determinants', videoId: 'NB7WuqWzDhw', duration: '18:10', description: 'A scalar value that describes matrix properties.' },
      { id: 4, title: 'Inverse Matrices', videoId: 'NB7WuqWzDhw', duration: '14:30', description: 'Solving matrix equations.' },
      { id: 5, title: 'Eigenvalues and Eigenvectors', videoId: 'NB7WuqWzDhw', duration: '16:40', description: 'Special vectors that only scale under transformation.' },
      { id: 6, title: 'Linear Transformations', videoId: 'NB7WuqWzDhw', duration: '19:50', description: 'Visualizing matrices as spatial transformations.' },
    ]
  }
];
