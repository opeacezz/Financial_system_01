<script setup lang="ts">
import { DialogManager } from "./dialog-manager";
import { WorkflowContext } from "@@/plugin-workflow/components/workflow-context.ts";
import DialogProvider from "@@/plugin-platform/components/k-dialog-form/dialog-provier.vue";

const { dialogs } = DialogManager;
</script>

<template>
  <template
    v-for="dialog in dialogs"
    :key="dialog.dialogId"
  >
    <WorkflowContext
      v-if="dialog.formCode"
      v-bind="dialog.workflow"
      :disabled="dialog.disabled"
      :biz-id="dialog.props?.id"
      :form-code="dialog.formCode"
      :not-use="dialog.notUse"
      :on-success="
        () => {
          DialogManager.closeDialog(dialog!.dialogId!);
        }
      "
    >
      <DialogProvider :dialog-id="dialog.dialogId!" />
    </WorkflowContext>
    <DialogProvider
      v-else
      :dialog-id="dialog.dialogId!"
    />
  </template>
</template>
