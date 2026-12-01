<script setup lang="ts">
import { type ParsedUDIGrammar } from './Parser';
import UDIVis from './UDIVis.vue';

interface TestSelectionScopesProps {
  specs: ParsedUDIGrammar[];
  scopes: string[];
}

const props = defineProps<TestSelectionScopesProps>();
</script>

<template>
  <!-- The same linked pair of charts once per scope: a brush in one scope
       filters only that scope's bar chart. -->
  <div class="scopes">
    <section v-for="scope in props.scopes" :key="scope" class="scope">
      <h3>scope "{{ scope }}"</h3>
      <div v-for="(spec, index) in props.specs" :key="index">
        <UDIVis :spec="spec" :scope="scope" />
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.scopes {
  display: flex;
  gap: 24px;
}
.scope {
  flex: 1;
  min-width: 420px;
}
</style>
