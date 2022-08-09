const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const RemovePlugin = require('remove-files-webpack-plugin');
const HtmlBeautifierPlugin = require('html-beautifier-webpack-plugin');

const pagesDir = './src/pages/';
const { getEntries } = require('./common');

// All html templates
const htmlTemplates = getEntries(pagesDir, 'html');

// const faviconPath = './src/favicon.png';

const buildPath = path.resolve(__dirname, '../dist');

module.exports = {
  // https://webpack.js.org/configuration/mode/
  mode: 'production',

  // This option controls if and how source maps are generated.
  // https://webpack.js.org/configuration/devtool/
  // devtool: 'source-map',

  // https://webpack.js.org/concepts/entry-points/#multi-page-application
  // entry: jsEntryPoints,
  entry: { index: './src/pages/index.js' },

  // how to write the compiled files to disk
  // https://webpack.js.org/concepts/output/
  output: {
    filename: 'js/[name].js', //.[contenthash]
    // sourceMapFilename: 'js/[name].map.js', // .[chunkhash]
    path: buildPath,
    clean: true,
  },

  // https://webpack.js.org/concepts/plugins/
  plugins: [
    ...Object.keys(htmlTemplates).map((page) => {
      return new HtmlWebpackPlugin({
        template: `./src/pages/${page}.html`,
        filename: `${page}.html`,
        minify: false,
        inject: false, // inject all links in header
        minify: {
          removeComments: true,
          collapseWhitespace: false,
          minifyJS: true,
        },
        // favicon: faviconPath, // need inject: true
        // chunks: [`${page}`],
      });
    }),
    new MiniCssExtractPlugin({
      filename: 'css/[name].css', // .[contenthash]
    }),
    // Remove folder after bild complete
    new RemovePlugin({
      after: { include: ['./dist/js'] },
    }),
    // https://github.com/zamanruhy/html-beautifier-webpack-plugin
    new HtmlBeautifierPlugin({
      html: {
        indent_size: 2,
        end_with_newline: true,
        indent_inner_html: true,
        preserve_newlines: true,
        max_preserve_newlines: 0,
        wrap_line_length: 120,
        extra_liners: [],
        js: {
          end_with_newline: false,
          preserve_newlines: true,
          max_preserve_newlines: 2,
          space_after_anon_function: true,
        },
        css: {
          end_with_newline: false,
          preserve_newlines: false,
          newline_between_rules: false,
        },
      },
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
        use: [
          MiniCssExtractPlugin.loader,
          {
            loader: 'css-loader',
            options: {
              importLoaders: 1,
            },
          },
          'postcss-loader',
        ],
      },
      {
        test: /\.(eot|woff|ttf|woff2)$/,
        type: 'asset/resource',
        generator: {
          filename: 'fonts/[name][ext]', // [name][hash][ext][query]
        },
      },
      {
        // https://webpack.js.org/guides/asset-modules/#resource-assets
        test: /\.(png|jpe?g|gif|svg)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'img/[name][ext]', // [name][hash][ext][query]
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

  // https://webpack.js.org/configuration/optimization/
  optimization: {
    // Combine all CSS in one. https://webpack.js.org/plugins/mini-css-extract-plugin/#extracting-all-css-in-a-single-file
    splitChunks: {
      cacheGroups: {
        styles: {
          name: 'styles',
          type: 'css/mini-extract',
          chunks: 'all',
          enforce: true,
        },
      },
    },
    minimizer: [
      // https://webpack.js.org/plugins/terser-webpack-plugin/
      new TerserPlugin({
        parallel: true,
      }),
      // https://webpack.js.org/plugins/mini-css-extract-plugin/#minimizing-for-production
      new CssMinimizerPlugin(),
    ],
  },
};
