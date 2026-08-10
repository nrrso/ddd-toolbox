import nx from '@nx/eslint-plugin'
import baseConfig from '../../eslint.config.mjs'

export default [
  ...baseConfig,
  ...nx.configs['flat/react'],
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    // Override or add rules here
    rules: {
      // tldraw renders ShapeUtil.component as a function component, hooks are safe there
      'react-hooks/rules-of-hooks': 'off',
    },
  },
]
