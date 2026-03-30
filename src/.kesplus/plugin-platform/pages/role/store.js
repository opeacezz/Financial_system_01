import { createInjectionState } from "@vueuse/core";
import { ref } from "vue";
import { RoleApi } from "./utils/api";
import { isEmpty } from "lodash-es";
const [useProvideRoleStore, useRoleStore] = createInjectionState(
  (initialValue) => {
    const roleId = ref(initialValue);
    const roleClassify = ref();
    const disabled = ref(false);
    const restfulTree = ref();
    const roleName = ref("");
    const dataScopedTree = ref();
    const checkedMenuId = ref([]);
    const checkedPermissionIds = ref([]);
    const checkedDataScoped = ref();
    const hiddenMenuIds = ref([]);
    function setRoleClassify(classify) {
      roleClassify.value = classify;
    }
    function setRoleId(id) {
      roleId.value = id;
    }
    function setDisabled(disable) {
      disabled.value = disable;
    }
    function setRoleName(name) {
      roleName.value = name;
    }

    function menuIndeterminate(node) {
      if (isEmpty(node.data.children)) {
        return false;
      }
      const childCheckedCount = hiddenMenuIds.value.filter((item) =>
        node.data?.children.map((c) => c.id).includes(item),
      ).length;
      if (!childCheckedCount) {
        return false;
      }
      if (childCheckedCount === node.data.children.length) {
        return false;
      }
      return true;
    }
    /**
     * 更新父节点状态
     * @param { * } node
     * @param { boolean } checked 是否选中
     */
    function toggleParentNode(node, checked) {
      const id = node.data.id;
      // 如果是设置选中状态
      if (checked) {
        if (hiddenMenuIds.value.includes(id)) {
          return;
        } else {
          hiddenMenuIds.value.push(id);
          if(node.parent){
            toggleParentNode(node.parent,true)
          }
          return;
        }
      } else {
        if(hiddenMenuIds.value.includes(id)){
          const childCheckedCount = hiddenMenuIds.value.filter((item) =>
            node.data?.children?.map((c) => c.id)?.includes(item),
          ).length;
          // 只有所有子几点都不是选中了，才移除选中状态
          if(childCheckedCount < 1){
           const index = hiddenMenuIds.value.findIndex(item => item === id)
           hiddenMenuIds.value.splice(index, 1);
           if(node.parent){
            toggleParentNode(node.parent,false)
           }
          }
        }
      }
    }

    /**
     * 更新所有子节点的选中状态。
     * @param {*} node
     * @param {*} checked
     */
    function toggleChildren(node,checked){
      if(!node.data?.isMenu){
        return
      }
      if(checked){
        if(!hiddenMenuIds.value.includes(node.data.id)){
          hiddenMenuIds.value.push(node.data.id)
        }
        if(isEmpty(node.childNodes)){
          return
        }
        node.childNodes.forEach(nd =>toggleChildren(nd,true))
      }else{
        const index = hiddenMenuIds.value.indexOf(node.data.id)
        if(index >-1){
          hiddenMenuIds.value.splice(index, 1);
        }
        if(isEmpty(node.childNodes)){
          return
        }
        node.childNodes.forEach(nd =>toggleChildren(nd,false))
      }
    }

    function toggleMenu(node) {
      const id = node.data.id;
      // 既没有选中，也不是半选
      if (!node.checked && !node.indeterminate) {
        return;
      }
      const index = hiddenMenuIds.value.indexOf(id);
      // 如果已经选中，那么取消选中所有子节点。并且冒泡设置所有父节点为半选状态或者取消勾选。
      if (index > -1) {
        hiddenMenuIds.value.splice(index, 1);
        toggleParentNode(node.parent,false);
        if(isEmpty(node.childNodes)){
          return
        }
        node.childNodes.forEach(nd =>toggleChildren(nd,false))
      } else {
        // 没有选中，那么选中所有子节点。并且冒泡设置所有父节点为半选状态或者全选状态。
        hiddenMenuIds.value.push(id);
        toggleParentNode(node.parent,true);
        if(isEmpty(node.childNodes)){
          return
        }
        node.childNodes.forEach(nd =>toggleChildren(nd,true))
      }
    }
    function relate() {
      return RoleApi.relate({
        id: roleId.value,
        permissionIds: restfulTree.value.getCheckedKeys().join(","),
        policyIds: dataScopedTree.value.getCheckedKeys(true).join(","),
        menuIds: hiddenMenuIds.value.join(","),
      });
    }
    return {
      roleId,
      disabled,
      roleName,
      roleClassify,
      setRoleClassify,
      setRoleName,
      setDisabled,
      setRoleId,
      checkedMenuId,
      checkedPermissionIds,
      checkedDataScoped,
      dataScopedTree,
      restfulTree,
      relate,
      toggleMenu,
      hiddenMenuIds,
      menuIndeterminate,
    };
  },
);
export { useProvideRoleStore, useRoleStore };
