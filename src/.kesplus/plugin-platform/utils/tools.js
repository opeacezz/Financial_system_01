// 表格排序
import { diff } from "deep-object-diff";

let sortMap = new Map();

export { sortMap };

/**
 * 排序
 * @param {object} options  
 * @param {string} options.prop  
 * @param {string} options.order  
 */
export const getSortChangeStr = ({ prop, order }) => {
  sortMap.set(prop, order);
  if (order == null) {
    sortMap.delete(prop);
  }
  return Array.from(sortMap)
    .map(([key, value]) => `${key}-${value}`)
    .join(",")
    .replaceAll("ascending", "asc")
    .replaceAll("descending", "desc");
};

export const clearSortMap = () => {
  sortMap = new Map();
};

/**
 * 用于下载文件的通用函数，接受响应数据、类型和文件名，创建 Blob 对象并触发下载操作。
 * 
 * @param {any} res - 响应的数据内容，可以是二进制或文本数据。
 * @param {string} type - 文件类型的 MIME 标识符，例如 'pdf' 对应 application/pdf。
 * @param {string} filename - 下载时使用的文件名。
 * 
 * @returns {void} 函数不返回任何值，但会通过模拟点击链接触发文件下载操作。
 * 
 * @example
 * // 示例：下载PDF文件
 * fetch('https://example.com/report.pdf')
 *   .then(response => response.blob())
 *   .then(blob => download(blob, 'pdf', 'report.pdf'));
 * 
 * // 示例：下载文本文件（如CSV）
 * const text = ' downloaded content';
 * download(text, 'txt', 'data.txt');
 */
export function download(res, type, filename) {
  if (!res) {
    throw new Error("res is empty");
  }
  // 创建blob对象，解析流数据
  const blob = res instanceof Blob ? res : new Blob([res], {
    // 设置返回的文件类型 pdf/word/excel
    type: `application/${type};charset=UTF-8`,
  });
  // 创建a标签模拟点击事件
  const a = document.createElement("a");
  const URL = window.URL || window.webkitURL;
  // 根据解析后的blob对象创建URL对象
  const href = URL.createObjectURL(blob);
  // 下载链接
  a.href = href;
  // 下载文件名
  a.download = filename;
  document.body.appendChild(a);
  // 点击a标签下载
  a.click();
  // 在内存中移除URL对象
  document.body.removeChild(a);
  window.URL.revokeObjectURL(href);
}

/**
 * 创建一个防抖动（debounce）函数，限制在指定时间内多次调用目标函数。
 * 防抖动函数会在一定时间后调用原函数，并且支持在等待开始前立即调用一次的选项。
 * 
 * @param {Function} fn - 需要防抖动处理的目标函数。
 * @param {number} wait - 等待的时间，以毫秒为单位。必须是一个有限数字。
 * @param {Object} [options] - 可选配置对象。
 * @param {boolean} [options.before=false] - 是否在等待开始前立即调用一次目标函数。
 * 
 * @returns {Function} 返回一个新的函数，该函数会在其生命周期内根据选项和等待时间限制调用原函数的频率。
 * 
 * @throws {TypeError} 如果 `wait` 不是一个有限的数字，则会抛出 TypeError 错误。
 * 
 * @example
 * // 示例：防抖动一个计数器函数，并在输入框中显示结果
 * const count = document.getElementById('count');
 * 
 * function updateCount() {
 *   console.log('更新计数器:', count.value);
 * }
 * 
 * const debounceUpdate = kDebounce(updateCount, 300, { before: true });
 * count.addEventListener('input', debounceUpdate);
 */
const kDebounce = (fn, wait, options = {}) => {
  if (!Number.isFinite(wait)) {
    throw new TypeError("Expected `wait` to be a finite number");
  }

  let leadingValue;
  let timeout;
  let resolveList = [];

  return function (...arguments_) {
    return new Promise((resolve) => {
      const shouldCallNow = options.before && !timeout;

      clearTimeout(timeout);

      timeout = setTimeout(() => {
        timeout = null;

        const result = options.before
          ? leadingValue
          : fn.apply(this, arguments_);

        for (resolve of resolveList) {
          resolve(result);
        }

        resolveList = [];
      }, wait);

      if (shouldCallNow) {
        leadingValue = fn.apply(this, arguments_);
        resolve(leadingValue);
      } else {
        resolveList.push(resolve);
      }
    });
  };
};

kDebounce.promise = (function_) => {
  let currentPromise;

  return async function (...arguments_) {
    if (currentPromise) {
      return currentPromise;
    }

    try {
      currentPromise = function_.apply(this, arguments_);
      return await currentPromise;
    } finally {
      currentPromise = undefined;
    }
  };
};

export { kDebounce };

export function difference(object, base) {
  return diff(base, object);
}
