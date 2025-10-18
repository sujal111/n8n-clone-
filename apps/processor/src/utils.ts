// Interpolate variables like {{trigger.body.name}} with actual values
export function interpolateVariables(
  config: any,
  nodeOutputs: Record<string, any>
): any {
  if (typeof config === 'string') {
    return interpolateString(config, nodeOutputs);
  }

  if (Array.isArray(config)) {
    return config.map((item) => interpolateVariables(item, nodeOutputs));
  }

  if (typeof config === 'object' && config !== null) {
    const result: any = {};
    for (const key in config) {
      result[key] = interpolateVariables(config[key], nodeOutputs);
    }
    return result;
  }

  return config;
}

function interpolateString(
  str: string,
  nodeOutputs: Record<string, any>
): string {
  // Match {{nodeId.path.to.value}}
  const regex = /\{\{([^}]+)\}\}/g;
  
  return str.replace(regex, (match, path) => {
    const parts = path.trim().split('.');
    let value: any = nodeOutputs;

    for (const part of parts) {
      if (value && typeof value === 'object' && part in value) {
        value = value[part];
      } else {
        return match; // Return original if path not found
      }
    }

    return String(value);
  });
}
