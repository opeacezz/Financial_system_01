<template>
  <KPage> <KSection>
    <el-form ref="formRef" label-width="auto" :model="form">
      <KRow>
        
              <KCol>
                
              <KRow>
                <KCell></KCell>
                <KCell></KCell>
              </KRow>
                
              <KRow>
                <KCell></KCell>
                <KCell></KCell>
              </KRow>
              </KCol>
      </KRow>
    </el-form>
  </KSection></KPage>
</template>
<script setup>
import { reactive } from 'vue'
const form = reactive({})
</script>
