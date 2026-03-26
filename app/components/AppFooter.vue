<!--
  AppFooter Component
  Footer đơn giản với thông tin liên hệ và copyright
-->
<template>
  <footer class="app-footer">
    <div class="container footer-inner">
      <div class="footer-grid">
        <!-- Brand -->
        <div class="footer-brand">
          <div class="footer-logo">
            <img src="~/assets/images/logo.png" alt="VPSShop" class="footer-logo-img" />
            <span class="logo-text">Luminor<span class="accent">VPS</span></span>
            
          </div>
          <p class="footer-desc">
            Dịch vụ VPS chất lượng cao, giá cả hợp lý.<br />
            Hỗ trợ 24/7, uptime 99.99%.
          </p>
        </div>

        <!-- Links -->
        <div class="footer-links">
          <h4>Dịch vụ</h4>
          <ul>
            <li><a href="#packages">Gói VPS</a></li>
            <li><a href="#">Cloud Server</a></li>
            <li><a href="#">Dedicated Server</a></li>
          </ul>
        </div>

        <!-- Contact -->
        <div class="footer-links">
          <h4>Liên hệ</h4>
          <ul>
            <li><Mail :size="14" class="contact-icon" /> support@luminor.pro</li>
            <li><Phone :size="14" class="contact-icon" /> Hotline: 1900-xxxx</li>
            <li><Globe :size="14" class="contact-icon" /> luminor.pro</li>
          </ul>
        </div>
      </div>

      <!-- Copyright -->
      <div class="footer-bottom">
        <p>&copy; {{ currentYear }} VPS Shop. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { Mail, Phone, Globe } from 'lucide-vue-next'

const currentYear = new Date().getFullYear()
</script>

<style scoped>
.app-footer {
  background: var(--color-bg-secondary);
  border-top: 1px solid var(--color-border);
  margin-top: var(--space-3xl);
  padding: var(--space-2xl) 0 var(--space-lg);
}

.footer-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: var(--space-2xl);
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: 20px;
  font-weight: 800;
  margin-bottom: var(--space-md);
}

.footer-logo .accent {
  color: var(--color-accent-primary);
}

.footer-logo-img {
  width: 24px;
  height: 24px;
  object-fit: contain;
  border-radius: 4px;
}

.footer-desc {
  color: var(--color-text-muted);
  font-size: 14px;
  line-height: 1.8;
}

.footer-links h4 {
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--color-text-secondary);
  margin-bottom: var(--space-md);
}

.footer-links ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.footer-links li {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--color-text-muted);
}

.contact-icon {
  flex-shrink: 0;
  opacity: 0.6;
}

.footer-links a {
  color: var(--color-text-muted);
  text-decoration: none;
  transition: color var(--transition-fast);
}

.footer-links a:hover {
  color: var(--color-accent-primary);
}

.footer-bottom {
  margin-top: var(--space-xl);
  padding-top: var(--space-lg);
  border-top: 1px solid var(--color-border);
  text-align: center;
  color: var(--color-text-muted);
  font-size: 13px;
}

@media (max-width: 768px) {
  .footer-grid {
    grid-template-columns: 1fr;
    gap: var(--space-xl);
  }
}
</style>
