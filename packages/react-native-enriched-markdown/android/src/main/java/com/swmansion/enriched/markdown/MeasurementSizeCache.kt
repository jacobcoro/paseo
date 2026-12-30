package com.swmansion.enriched.markdown

/** Size-only cache: no views, spans, Contexts or callbacks survive unmount. */
internal class MeasurementSizeCache(
  private val capacity: Int = 512,
  private val maxMarkdownBytes: Long = 4L * 1024 * 1024,
) {
  data class Key(val markdown: String, val propsHash: Int, val width: Float, val splitTableSegments: Boolean)

  private val sizes = LinkedHashMap<Key, Long>(16, 0.75f, true)
  private var markdownBytes = 0L

  @Synchronized
  fun get(key: Key): Long? = sizes[key]

  @Synchronized
  fun put(key: Key, size: Long) {
    val keyBytes = key.markdown.length.toLong() * 2
    if (capacity == 0 || keyBytes > maxMarkdownBytes) return
    if (sizes.put(key, size) == null) markdownBytes += keyBytes
    // Streaming revisions retain distinct source strings even when the entry count stays small.
    val oldest = sizes.entries.iterator()
    while (sizes.size > capacity || markdownBytes > maxMarkdownBytes) {
      markdownBytes -= oldest.next().key.markdown.length.toLong() * 2
      oldest.remove()
    }
  }

  @Synchronized
  fun removeMatchingMarkdown(markdown: String) {
    val entries = sizes.entries.iterator()
    while (entries.hasNext()) {
      if (entries.next().key.markdown == markdown) {
        markdownBytes -= markdown.length.toLong() * 2
        entries.remove()
      }
    }
  }

  @Synchronized
  fun clear() {
    sizes.clear()
    markdownBytes = 0L
  }
}
