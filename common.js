const fs = require('fs');

module.exports = {
  getEntries: (dir, ext) => {
    return fs
      .readdirSync(dir)
      .filter((file) => file.match(new RegExp('.*\\.' + ext + '$')))
      .map((file) => {
        return {
          name: file.replace(/\.[^/.]+$/, ''),
          path: dir + file,
        };
      })
      .reduce((acc, file) => {
        acc[file.name] = file.path;
        return acc;
      }, {});
  },
};
