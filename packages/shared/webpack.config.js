const { mergeWithRules } = require("webpack-merge");
const singleSpaDefaults = require("webpack-config-single-spa-react-ts");
const TsconfigPathsPlugin = require("tsconfig-paths-webpack-plugin");
const path = require('path');
const webpack = require('webpack');

let dotenv = require('dotenv').config({ path: __dirname + '/.envLocal' });

if(process.env.NODE_ENV === 'test'){
   dotenv = require('dotenv').config({ path: __dirname + '/.envTest' });
}else if(process.env.NODE_ENV == 'prod'){
   dotenv = require('dotenv').config({ path: __dirname + '/.envProd' });
}else if(process.env.NODE_ENV == 'dev'){
  dotenv = require('dotenv').config({ path: __dirname + '/.envDev' });
}

const defaultConfig = singleSpaDefaults({
  orgName: "msp",
  projectName: "shared",
});

module.exports = mergeWithRules({
  module: {
    rules: {
      test: "match",
      use: "replace",
    },
  },
})(defaultConfig, {
  
  resolve: {
    extensions: [".ts", ".d.ts", ".tsx", ".js", ".jsx"],
    preferRelative: true,
    plugins: [new TsconfigPathsPlugin()],
    modules: [
      __dirname,
      'node_modules',
    ],
  },
  devServer: {
    port: 9001,
    https: Boolean(process.env.HTTPS),
    historyApiFallback: true,  // Esta línea maneja las rutas de historial de navegación en una SPA de React
  },
  externals: [/^@msp\/.+/],
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: "main.js",
  },
  optimization: {
    splitChunks: {
      name: 'common-dependencies.js',
    },
  },
  plugins: [
    new webpack.DefinePlugin({
      process:{
          'NODE_ENV': JSON.stringify(process.env.NODE_ENV),
          'URLCONEXIONGRAPQL': JSON.stringify(dotenv.parsed.URLCONEXIONGRAPQL),
          'URLKEYCLOACK': JSON.stringify(dotenv.parsed.URLKEYCLOACK),
          'REALMKEYCLOACK': JSON.stringify(dotenv.parsed.REALMKEYCLOACK),
          'CLIENTCLOACK': JSON.stringify(dotenv.parsed.CLIENTCLOACK),
          'URLHOME': JSON.stringify(dotenv.parsed.URLHOME),
          'CLIENT_KEYCLOACK_ROL': JSON.stringify(dotenv.parsed.CLIENT_KEYCLOACK_ROL),
          'FRONT_ETIQUETA': JSON.stringify(dotenv.parsed.FRONT_ETIQUETA),
      }
    })
  ],
  devtool: 'source-map',
 
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: [
          require.resolve("style-loader", {
            paths: [require.resolve("webpack-config-single-spa")],
          }),
          require.resolve("css-loader", {
            paths: [require.resolve("webpack-config-single-spa")],
          }),
          {
            loader: "postcss-loader",
            options: {
              postcssOptions: {
                plugins: [
                  require("tailwindcss"),
                  require("autoprefixer"),
                ],
              },
            },
          },
        ],
      },
      {
        test: /\.tsx?$/,
        loader: 'ts-loader',
      },
    ],
  },
});
