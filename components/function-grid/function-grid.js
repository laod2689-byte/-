const util = require("../../utils/util");

Component({
  properties: {
    items: { type: Array, value: [] },
  },

  methods: {
    onTap(e) {
      const url = e.currentTarget.dataset.url;
      if (url) {
        util.navTo(url);
      }
    },
  },
});
