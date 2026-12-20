import type { TermGroup } from '../../components/content/KeyTerms';

export const KEY_TERM_GROUPS: readonly TermGroup[] = [
  {
    title: 'Relationships and linearising',
    to: 'nonlin/investigate',
    linkText: 'Open the investigation simulator →',
    terms: [
      { name: 'Independent variable', meaning: 'The variable you change on purpose. It goes on the x-axis.' },
      { name: 'Dependent variable', meaning: 'The variable you measure as a result of the change. It goes on the y-axis.' },
      { name: 'Theoretical relationship', meaning: 'The physics idea the experiment is built on, usually written as an equation linking the two variables.' },
      { name: 'Inverse relationship (y ∝ 1/x)', meaning: 'A curve that drops steeply and then flattens. Plotting y against 1/x gives a straight line through the origin.' },
      { name: 'Inverse-squared relationship (y ∝ 1/x²)', meaning: 'Like the inverse curve but steeper. Plotting y against 1/x² gives a straight line.' },
      { name: 'Squared relationship (y ∝ x²)', meaning: 'A curve that rises and steepens, like a parabola. Plotting y against x² gives a straight line.' },
      { name: 'Square-root relationship (y ∝ √x)', meaning: 'A curve that rises steeply and then flattens. Plotting y against √x gives a straight line.' },
      { name: 'Linearising (transforming)', meaning: 'Processing the x-values so that a plot of y against the new values is a straight line, so a gradient can be found.' },
    ],
  },
  {
    title: 'Analysing the data',
    to: 'nonlin/investigate',
    linkText: 'Open the investigation simulator →',
    terms: [
      { name: 'Line of best fit', meaning: 'The straight line that passes as close as possible to all the plotted points, with about the same number on each side.' },
      { name: 'Gradient', meaning: 'On a straight-line graph, the change in y divided by the change in x. Only meaningful on a linearised graph.' },
      { name: 'Outlier', meaning: 'A data point that does not follow the trend of the rest of the data. It should be checked, and only removed with a reason.' },
      { name: 'Lower limit of data', meaning: 'The smallest value of the independent variable that gives valid measurements of the dependent variable.' },
      { name: 'Upper limit of data', meaning: 'The largest value of the independent variable that gives valid measurements of the dependent variable.' },
      {
        name: 'Coefficient of determination (r²)',
        meaning: 'A number between 0 and 1 that shows how closely the points lie on the line. A value near 1 means a close fit, but it does not prove the relationship is linear.',
      },
    ],
  },
];
