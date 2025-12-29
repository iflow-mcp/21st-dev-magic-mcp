// Override console for Cursor's error handling

const originalConsoleLog = console.log;
const originalConsoleError = console.error;

export function setupJsonConsole() {
  console.log = function (...args) {
    // 检查第一个参数是否是包含JSON-RPC响应的对象
    const firstArg = args[0];
    const isJsonRpcResponse = typeof firstArg === 'object' &&
      firstArg !== null &&
      ('jsonrpc' in firstArg || 'result' in firstArg || 'error' in firstArg);

    if (isJsonRpcResponse) {
      // 这是MCP协议响应，直接输出原始对象不做转换
      originalConsoleLog(JSON.stringify(firstArg));
    } else {
      // 这是调试日志，输出到stderr
      const message = args
        .map((arg) => {
          if (typeof arg === "object" || Array.isArray(arg)) {
            try {
              return JSON.stringify(arg);
            } catch (e) {
              return String(arg);
            }
          }
          return String(arg);
        })
        .join(" ");

      originalConsoleError(
        JSON.stringify({
          jsonrpc: "2.0",
          method: "window/logMessage",
          params: {
            type: 3,
            message: message,
          },
        })
      );
    }
  };

  console.error = function (...args) {
    // 检查第一个参数是否是包含JSON-RPC响应的对象
    const firstArg = args[0];
    const isJsonRpcResponse = typeof firstArg === 'object' &&
      firstArg !== null &&
      ('jsonrpc' in firstArg || 'result' in firstArg || 'error' in firstArg);

    if (isJsonRpcResponse) {
      // 这是MCP协议响应，直接输出原始对象不做转换
      originalConsoleError(JSON.stringify(firstArg));
    } else {
      // 这是调试日志，转换为window/logMessage
      const message = args
        .map((arg) => {
          if (typeof arg === "object" || Array.isArray(arg)) {
            try {
              return JSON.stringify(arg);
            } catch (e) {
              return String(arg);
            }
          }
          return String(arg);
        })
        .join(" ");

      originalConsoleError(
        JSON.stringify({
          jsonrpc: "2.0",
          method: "window/logMessage",
          params: {
            type: 1,
            message: message,
          },
        })
      );
    }
  };
}