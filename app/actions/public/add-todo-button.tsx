import { clientEntry, on } from 'remix/component'
import type { Handle } from 'remix/component'

import { getMessages, type Language } from '../../i18n.ts'
import { buttonStyle } from '../../ui/button.tsx'
import { Icon } from '../../ui/icon.tsx'
import { Plus } from '../../ui/icons.ts'
import { Tooltip } from '../../ui/tooltip.tsx'

export const AddTodoButton = clientEntry(
  import.meta.url,
  function AddTodoButton(handle: Handle<{ home: string; language: Language }>) {
    return () => {
      let { add } = getMessages(handle.props.language)

      return (
        <Tooltip label={add}>
          <button
            type="submit"
            aria-label={add}
            mix={[
              on('rmx:navigation', async (event, signal) => {
                let form = event.element
                let navigationSignal

                try {
                  navigationSignal = await event.finished
                } catch {
                  return
                }

                if (signal.aborted || navigationSignal.aborted) return
                if (window.location.pathname === handle.props.home) {
                  if (form instanceof HTMLFormElement) form.reset()
                  document.querySelector<HTMLInputElement>('#new-todo')?.focus()
                }
              }),
              buttonStyle('default', 'icon'),
            ]}
          >
            <Icon icon={Plus} />
          </button>
        </Tooltip>
      )
    }
  },
)