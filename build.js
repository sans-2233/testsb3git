module.exports = class WBTasks {
  async buildhtml(pack, options) {
    return {status: 'BUILD SUCCESSFUL'};
  }
  async run() {
    return {status: 'RUN SUCCESSFUL'};
  }
  async debug() {
    return {status: 'DEBUG SUCCESSFUL'};
  }
};