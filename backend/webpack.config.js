const path = require('path');
const webpack = require('webpack');
const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const { NODE_ENV = 'dev' } = process.env;

module.exports = {
  entry: './src/main.ts',
  mode: 'development',
  target: 'node',
  plugins: [
    new webpack.IgnorePlugin({
      /**
       * There is a small problem with Nest's idea of lazy require() calls,
       * Webpack tries to load these lazy imports that you may not be using,
       * so we must explicitly handle the issue.
       * Refer to: https://github.com/nestjs/nest/issues/1706
       */
      checkResource(resource) {
        const lazyImports = [
          '@nestjs/swagger',
          '@nestjs/microservices',
          '@nestjs/microservices/microservices-module',
          '@nestjs/microservices/microservices-module.js',
          '@nestjs/platform-express',
          '@nestjs/websockets/socket-module',
          '@nestjs/websockets/socket-module.js',
          '@fastify/static',
          'class-transformer/storage',
          'cache-manager',
          'class-validator',
          'class-transformer',
          'fastify-swagger'
        ];
        if (!lazyImports.includes(resource)) {
          return false;
        }
        try {
          require.resolve(resource);
        } catch (err) {
          return true;
        }
        return false;
      }
    }),
    new webpack.DefinePlugin({
      'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV)
    }),
    new CopyPlugin({ patterns: ['environments/**/*.*'] })
  ],
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'main.js'
  },
  resolve: {
    extensions: ['.ts', '.js'],
    plugins: [new TsconfigPathsPlugin({ configFile: './tsconfig.build.json' })]
  },
  module: {
    rules: [{ test: /\.ts$/, loader: 'ts-loader' }]
  },
  ignoreWarnings: [
    // Nest, Express and Mongoose load optional modules lazily; webpack cannot resolve them statically.
    { module: /node_modules[\\/](express|@nestjs|mongoose|optional|dtrace-provider)/ },
  ],
};
