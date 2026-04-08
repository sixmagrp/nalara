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
  status?: "featured" | "core"; // Diganti dari color?: string menjadi status
  lessons: Lesson[];
}

export const MODULES: ModuleData[] = [
  {
    id: "01",
    title: "Foundational Algebra",
    description: "The bedrock of mathematical reasoning and symbolic logic.",
    icon: Sigma,
    totalLessons: 6,
    domainKey: "Algebra",
    lessons: [
      { id: 1, title: 'Variables and Expressions', videoId: 'vDqOoI-4Z6M', duration: '10:15', description: 'Understanding how letters represent numbers in mathematical statements.' },
      { id: 2, title: 'Solving Linear Equations', videoId: 'L0_K_xXDM_E', duration: '15:30', description: 'Step-by-step techniques for isolating variables in equations.' },
      { id: 3, title: 'Graphing Linear Functions', videoId: 'm6_A8C6_A8C', duration: '12:45', description: 'Visualizing equations on the Cartesian plane.' },
      { id: 4, title: 'Systems of Equations', videoId: 'fL_K_xXDM_E', duration: '18:20', description: 'Finding the intersection of multiple linear relationships.' },
      { id: 5, title: 'Polynomials and Factoring', videoId: 'N9v_A8C6_A8C', duration: '14:10', description: 'Breaking down complex expressions into simpler components.' },
      { id: 6, title: 'Quadratic Equations', videoId: 'Z5_A8C6_A8C', duration: '16:50', description: 'Solving equations of the second degree using various methods.' },
    ]
  },
  {
    id: "02",
    title: "Trigonometric Functions",
    description: "Exploring periodic relationships like $\\sin(x)$ and circular motion.",
    icon: Triangle,
    totalLessons: 6,
    domainKey: "Trigonometry",
    lessons: [
      { id: 1, title: 'The Unit Circle', videoId: '1m9p9z9z9z9', duration: '12:45', description: 'The foundation of trigonometric ratios on a circle where $r=1$.' },
      { id: 2, title: 'Sine and Cosine Graphs', videoId: 'A8C6_A8C6_A8', duration: '15:20', description: 'Visualizing periodic wave functions like $y = \\sin(x)$.' },
      { id: 3, title: 'Trigonometric Identities', videoId: 'B9C7_B9C7_B9', duration: '18:10', description: 'Fundamental relationships between trig functions.' },
      { id: 4, title: 'Inverse Trig Functions', videoId: 'C0D8_C0D8_C0', duration: '14:30', description: 'Finding angles from known ratios.' },
      { id: 5, title: 'Law of Sines and Cosines', videoId: 'D1E9_D1E9_D1', duration: '16:40', description: 'Solving non-right triangles.' },
      { id: 6, title: 'Polar Coordinates', videoId: 'E2F0_E2F0_E2', duration: '13:50', description: 'An alternative way to represent points in space.' },
    ]
  },
  {
    id: "03",
    title: "Differential Calculus",
    description: "Mastering the language of change and rates of flow.",
    icon: TrendingUp,
    totalLessons: 6,
    domainKey: "Calculus",
    status: "featured",
    lessons: [
      { id: 1, title: 'Limits and Continuity', videoId: 'NB7WuqWzDhw', duration: '12:45', description: 'Introduction to the fundamental concept of approaching a value.' },
      { id: 2, title: 'The Derivative Definition', videoId: 'WUvTqyG_G_G', duration: '18:20', description: 'Transitioning from average to instantaneous velocity.' },
      { id: 3, title: 'Power and Product Rules', videoId: 'XWwUrH_H_H_H', duration: '15:10', description: 'Efficient techniques for basic differentiation.' },
      { id: 4, title: 'The Chain Rule', videoId: 'YVxVsI_I_I_I', duration: '14:30', description: 'Differentiating composite functions.' },
      { id: 5, title: 'Implicit Differentiation', videoId: 'ZWyWtJ_J_J_J', duration: '16:20', description: 'Handling equations where y is not explicitly defined.' },
      { id: 6, title: 'Optimization Problems', videoId: 'AXxXuK_K_K_K', duration: '19:45', description: 'Using derivatives to find maximum and minimum values.' },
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
      { id: 1, title: 'Antiderivatives', videoId: 'BYyYvL_L_L_L', duration: '12:45', description: 'Reversing the process of differentiation.' },
      { id: 2, title: 'Riemann Sums', videoId: 'CZzZwM_M_M_M', duration: '15:20', description: 'Approximating area using rectangles.' },
      { id: 3, title: 'Definite Integrals', videoId: 'DAaAxN_N_N_N', duration: '18:10', description: 'The fundamental theorem of calculus.' },
      { id: 4, title: 'Integration by Substitution', videoId: 'EBbByO_O_O_O', duration: '14:30', description: 'The inverse of the chain rule.' },
      { id: 5, title: 'Integration by Parts', videoId: 'FCcCyP_P_P_P', duration: '16:40', description: 'The inverse of the product rule.' },
      { id: 6, title: 'Volumes of Revolution', videoId: 'GDdDzQ_Q_Q_Q', duration: '19:50', description: 'Calculating 3D volumes using integration.' },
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
      { id: 1, title: 'Points, Lines, and Planes', videoId: 'HEeEaR_R_R_R', duration: '10:45', description: 'The basic building blocks of geometry.' },
      { id: 2, title: 'Angle Relationships', videoId: 'IFfFbS_S_S_S', duration: '12:20', description: 'Vertical, complementary, and supplementary angles.' },
      { id: 3, title: 'Triangle Congruence', videoId: 'JGgGcT_T_T_T', duration: '15:10', description: 'Proving triangles are identical.' },
      { id: 4, title: 'Parallel Lines and Transversals', videoId: 'KHhHdU_U_U_U', duration: '14:30', description: 'Special angles formed by parallel lines.' },
      { id: 5, title: 'Quadrilaterals', videoId: 'LIiIeV_V_V_V', duration: '16:20', description: 'Properties of four-sided polygons.' },
      { id: 6, title: 'Circle Theorems', videoId: 'MJjJfW_W_W_W', duration: '18:50', description: 'Angles and segments in circles.' },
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
      { id: 1, title: 'Matrix Operations', videoId: 'NKkKgX_X_X_X', duration: '12:45', description: 'Addition, subtraction, and scalar multiplication.' },
      { id: 2, title: 'Matrix Multiplication', videoId: 'OLlLhY_Y_Y_Y', duration: '15:20', description: 'The dot product of rows and columns.' },
      { id: 3, title: 'Determinants', videoId: 'PMmMiZ_Z_Z_Z', duration: '18:10', description: 'A scalar value that describes matrix properties.' },
      { id: 4, title: 'Inverse Matrices', videoId: 'QNnNjA_A_A_A', duration: '14:30', description: 'Solving matrix equations.' },
      { id: 5, title: 'Eigenvalues and Eigenvectors', videoId: 'ROoOkB_B_B_B', duration: '16:40', description: 'Special vectors that only scale under transformation.' },
      { id: 6, title: 'Linear Transformations', videoId: 'SPpPlC_C_C_C', duration: '19:50', description: 'Visualizing matrices as spatial transformations.' },
    ]
  }
];
