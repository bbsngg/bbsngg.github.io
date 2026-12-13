---
layout: academic
permalink: /
title: "Dingjie Song"
description: "Dingjie Song — Ph.D. student at Lehigh University researching LLM agents and AI for scientific discovery."
redirect_from:
  - /about/
  - /about.html
---
{% include academic/profile.html %}
{% include academic/news.html %}
<section class="home-section" aria-labelledby="publications">
  <div class="section-heading">
    <h2 id="publications">Selected Publications</h2>
    <a href="{{ '/publications/' | relative_url }}">All publications →</a>
  </div>
  <p class="muted small">* denotes equal contribution.</p>
  {% include academic/publications.html selected=true %}

</section>
{% include academic/experience.html %}
<div class="closing-grid">
  {% include academic/grants.html %}
  {% include academic/awards.html %}
  {% include academic/service.html %}
</div>
<p class="map-link"><a href="https://mapmyvisitors.com/web/1bvss">Visitor map ↗</a></p>
<dialog id="paper-preview" aria-labelledby="preview-title">
  <form method="dialog"><button autofocus aria-label="Close preview">×</button></form>
  <h2 id="preview-title"></h2>
  <p class="publication-venue"></p>
  <figure class="preview-figure">
    <div class="figure-viewport">
      <button class="figure-zoom" type="button" aria-label="Enlarge figure" aria-pressed="false"><img class="preview-image" alt=""></button>
    </div>
    <figcaption><span></span><button type="button" class="zoom-label">Zoom in</button></figcaption>
  </figure>
  <p class="preview-description"></p>
  <div class="preview-links"></div>
</dialog>
