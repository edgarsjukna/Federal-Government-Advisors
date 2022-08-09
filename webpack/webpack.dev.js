const HtmlWebpackPlugin = require('html-webpack-plugin');
const faviconPath = './src/favicon.png';

const pagesDir = './src/pages/';
const { getEntries } = require('./common');
const jsEntryPoints = getEntries(pagesDir, 'js');
const htmlTemplates = getEntries(pagesDir, 'html');

module.exports = {
  // https://webpack.js.org/configuration/mode/
  mode: 'development',

  // This option controls if and how source maps are generated.
  // https://webpack.js.org/configuration/devtool/
  devtool: 'eval-cheap-module-source-map',

  // https://webpack.js.org/concepts/entry-points/#multi-page-application
  entry: jsEntryPoints,

  // https://webpack.js.org/configuration/dev-server/
  devServer: {
    port: 8080,
    hot: false,
    liveReload: true,
    open: true
    // writeToDisk: false // https://webpack.js.org/configuration/dev-server/#devserverwritetodisk-
  },

  // https://webpack.js.org/concepts/plugins/
  plugins: [
    ...Object.keys(htmlTemplates).map((page) => {
      return new HtmlWebpackPlugin({
        template: `./src/pages/${page}.html`,
        filename: `${page}.html`,
        chunks: [`${page}`],
        favicon: faviconPath,
        inject: true,
      });
    }),
  ],
  // https://webpack.js.org/concepts/loaders/
  module: {
    rules: [
      {
        // https://webpack.js.org/loaders/babel-loader/#root
        test: /\.m?js$/i,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env'],
          },
        },
      },
      {
        // https://webpack.js.org/loaders/css-loader/#root
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
      {
        // https://webpack.js.org/guides/asset-modules/#resource-assets
        test: /\.(png|jpe?g|gif|svg)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'img/[hash][ext][query]',
        },
      },
      {
        test: /\.(eot|woff|ttf|woff2)$/,
        type: 'asset/resource',
        generator: {
          filename: 'fonts/[hash][ext][query]',
        },
      },
      {
        // https://webpack.js.org/guides/asset-modules/#replacing-inline-loader-syntax
        resourceQuery: /raw/,
        type: 'asset/source',
      },
      {
        // https://webpack.js.org/loaders/html-loader/#usage
        resourceQuery: /template/,
        loader: 'html-loader',
      },
    ],
  },
};

// function getEntries(dir, ext) {
//   return fs
//     .readdirSync(dir)
//     .filter((file) => file.match(new RegExp(".*\\." + ext + "$")))
//     .map((file) => {
//       return {
//         name: file.replace(/\.[^/.]+$/, ""),
//         path: dir + file,
//       };
//     })
//     .reduce((acc, file) => {
//       acc[file.name] = file.path;
//       return acc;
//     }, {});
// }
