import "./styles/css-vars.scss";
/**
 *
 * @param {Object} param
 * @param {import('vue').App} param.app
 */
export function onAppCreated({ app }) {

}

export function defineLayoutConfig(data) {
  return {
    ...data,
    themes: data.themes.concat([{ label: '金仓红', value: 'kesplus' }])
  }
}