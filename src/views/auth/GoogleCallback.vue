<script setup>
import { onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

onMounted(() => {
  const token = route.query.token;

  if (token) {
    // Save token
    auth.setToken(token);

    // Redirect to home
    router.push("/");
  } else {
    router.push("/login");
  }
});
</script>

<template>
  <div>Logging in with Google...</div>
</template>
