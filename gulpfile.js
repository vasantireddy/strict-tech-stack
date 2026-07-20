const gulp = require('gulp');
const handlebars = require('gulp-compile-handlebars');
const rename = require('gulp-rename');
const del = require('del');
const browserSync = require('browser-sync').create();

const paths = {
  template: 'src/templates/index.hbs',
  partials: 'src/templates/partials/',
  data: './src/data/content.json',
  assets: 'src/assets/**/*',
  dist: 'dist'
};

// Remove the previous build output
function clean() {
  return del([paths.dist]);
}

// Compile the Handlebars template + JSON data into static HTML
function html() {
  // require() is re-evaluated each run so watch mode picks up data edits
  delete require.cache[require.resolve(paths.data)];
  const data = require(paths.data);

  const options = {
    ignorePartials: true,
    batch: [paths.partials],
    helpers: {}
  };

  return gulp
    .src(paths.template)
    .pipe(handlebars(data, options))
    .pipe(rename({ basename: 'index', extname: '.html' }))
    .pipe(gulp.dest(paths.dist));
}

// Copy CSS / images / other static assets into dist
function assets() {
  return gulp
    .src(paths.assets, { base: 'src/assets' })
    .pipe(gulp.dest(paths.dist + '/assets'));
}

function serve(cb) {
  browserSync.init({
    server: { baseDir: paths.dist },
    open: false
  });
  cb();
}

function reload(cb) {
  browserSync.reload();
  cb();
}

function watchFiles() {
  gulp.watch(
    ['src/templates/**/*.hbs', paths.data],
    gulp.series(html, reload)
  );
  gulp.watch(paths.assets, gulp.series(assets, reload));
}

const build = gulp.series(clean, gulp.parallel(html, assets));
const dev = gulp.series(build, serve, watchFiles);

exports.clean = clean;
exports.html = html;
exports.assets = assets;
exports.build = build;
exports.watch = dev;
exports.default = dev;
