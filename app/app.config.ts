export default defineAppConfig({
  ui: {
    colors: {
      neutral: 'neutral'
    },
    tooltip: {
      slots: {
        content: 'mono h-auto rounded-none bg-paper px-1.5 py-1 text-[10px] text-ink shadow-none ring-frame'
      }
    },
    // Neutral link buttons fill a cell of the site's grid. These classes come after the theme's
    // and its size variants, so they win; the theme still brings the mute to ink hover
    button: {
      compoundVariants: [
        {
          color: 'neutral',
          variant: 'link',
          class: {
            base: 'mono rounded-none gap-1.5 px-4 py-3 text-[11px] font-normal outline-acc focus-visible:outline-1 focus-visible:-outline-offset-1',
            leadingIcon: 'size-3'
          }
        },
        {
          color: 'neutral',
          variant: 'link',
          active: true,
          class: 'bg-acc/8 text-acc hover:text-acc'
        }
      ],
      defaultVariants: {
        color: 'neutral',
        variant: 'link'
      }
    },
    // Heading anchors would hang outside the frame, so they stay hidden
    prose: {
      p: { base: 'text-sm leading-6' },
      h2: {
        slots: { base: 'mt-10 mb-4 scroll-mt-8 text-lg font-medium tracking-[-.01em] lg:scroll-mt-8', leading: 'lg:hidden' }
      },
      h3: {
        slots: { base: 'mt-8 mb-3 scroll-mt-8 text-base font-medium lg:scroll-mt-8', leading: 'lg:hidden' }
      },
      h4: {
        slots: { base: 'mt-6 mb-2 scroll-mt-8 text-base font-medium lg:scroll-mt-8', leading: 'lg:hidden' }
      },
      a: { base: 'link border-b-0 font-normal text-ink hover:text-acc' },
      li: { base: 'text-sm leading-6' },
      ul: { base: 'marker:text-inherit' },
      ol: { base: 'marker:text-inherit' },
      blockquote: { base: 'border-s border-frame' },
      hr: { base: '-mx-5 my-10 border-rule' },
      img: {
        slots: { base: 'rounded-none border border-rule', zoomedImage: 'rounded-none' }
      },
      code: {
        base: 'rounded-none px-1 py-0 text-[.9em]',
        variants: {
          color: { neutral: 'border-rule bg-rule/50 text-ink' }
        }
      },
      pre: {
        slots: { base: 'rounded-none border-rule bg-rule/40', header: 'rounded-none border-rule' }
      }
    }
  }
})
