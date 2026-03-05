const nodePath = require("path");

module.exports = function (api) {
  api.cache(true);

  const appRoot = nodePath.resolve(__dirname, "app");

  return {
    presets: [ "babel-preset-expo" ],
    plugins: [
      function inlineExpoRouterContextEnv({ types }) {
        return {
          name: "inline-expo-router-context-env",
          visitor: {
            MemberExpression(path, state) {
              const object = path.node.object;

              const filename = state?.file?.opts?.filename;

              const relativeAppRoot = filename
                ? nodePath
                  .relative(nodePath.dirname(filename), appRoot)
                  .replace(/\\/g, "/")
                : "../../app";

              if (
                !types.isMemberExpression(object) ||
                !types.isIdentifier(object.object, { name: "process" }) ||
                !types.isIdentifier(object.property, { name: "env" })
              ) {
                return;
              }

              if (path.node.computed && types.isStringLiteral(path.node.property)) {
                if (path.node.property.value === "EXPO_ROUTER_APP_ROOT") {
                  path.replaceWith(types.stringLiteral(relativeAppRoot));
                } else if (path.node.property.value === "EXPO_ROUTER_IMPORT_MODE") {
                  path.replaceWith(types.stringLiteral("sync"));
                }

                return;
              }

              if (!types.isIdentifier(path.node.property)) {
                return;
              }

              if (path.node.property.name === "EXPO_ROUTER_APP_ROOT") {
                path.replaceWith(types.stringLiteral(relativeAppRoot));
              } else if (path.node.property.name === "EXPO_ROUTER_IMPORT_MODE") {
                path.replaceWith(types.stringLiteral("sync"));
              }
            },
          },
        };
      },
    ]
  };
};
