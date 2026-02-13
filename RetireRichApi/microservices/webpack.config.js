const path = require('path');

module.exports = {
  entry: './app.js', // Change this to your main entry file
  target: 'node',          // Specify that we're bundling for Node.js
  mode: 'production',      // Production mode enables optimizations like minification
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js'  // The bundled output file
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',  // You can use Babel to transpile in the bundle
          options: {
            presets: ['@babel/preset-env']
          }
        }
      }
    ]
  }
};
