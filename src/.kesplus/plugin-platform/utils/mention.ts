export interface MentionOption {
  id: string;
  label: string;
  value: string;
  name?: string;
}

const mentionRegex = /@(.*?)\s/g;

function getName(item: MentionOption) {
  return item.name || item.label || item.value;
}

/**
 * 从包含提及信息里解析出人员的id
 */
export function getMentionIdFromInput(input: string, mentionOptions: MentionOption[]) {
  const ids = new Set<string>();
  const arr = parseMentions(input);
  if (arr.length === 0) {
    return ids;
  }
  mentionOptions.forEach(item => {
    const name = getName(item);
    if (name && arr.includes(name)) {
      ids.add(item.id);
    }
  });
  return ids;
}

/**
 * 从提及评论里解析出人名
 */
export function parseMentions(input: string) {
  const matches = [...input.matchAll(mentionRegex)];
  return matches.map(match => match[1]);
}

/**
 * 提及功能的通用函数
 */
export function useMention(options?: {
  /** 是否将人名替换为包含id的内容 */
  isEncode?: boolean;
}) {
  const { isEncode } = options || {};

  /**
   * 替换@xx 人名为 @{id=xx,name=xx}。比如 `@w aa` 替换为 `@{id=xx,name=xx} aa`
   */
  function encode(input: string, mentionOptions: MentionOption[]) {
    if (!isEncode) {
      return input;
    }

    return input.replace(mentionRegex, (match, p1) => {
      const user = mentionOptions.find(u => getName(u) === p1);
      if (!user) {
        return match;
      }
      const name = encodeURI(getName(user));
      return `@{id=${user.id},name=${name}} `;
    });
  }

  /**
   * 逆向替换 `@{id=xx,name=aa} bb` 为 `@aa`
   */
  function decode(str: string) {
    if (!isEncode) {
      return str;
    }
    const regex = /@\{id=(.*?),name=(.*?)\}\s/g;
    return str.replace(regex, (match, _, name) => `@${decodeURI(name)} `);
  }

  return {
    encodeMention: encode,
    decodeMention: decode,
  };
}
