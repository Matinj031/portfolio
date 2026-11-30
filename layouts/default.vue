<script setup lang="ts"></script>

<template>
  <div>
    <InspiraNav />
    <slot />
  </div>
</template>

<style>
@reference "../assets/css/main.css";

body {
  @apply bg-background text-foreground;
}
</style>
