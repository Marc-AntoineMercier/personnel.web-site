import { Select as KSelect } from '@kobalte/core/select';
import Check from '@lucide/solid/icons/check';
import ChevronDown from '@lucide/solid/icons/chevron-down';
import { cursor } from '@/directives';

export type SelectOption<V extends string = string> = {
  readonly value: V;
  readonly label: string;
};

export type SelectProps<V extends string = string> = {
  readonly options: readonly SelectOption<V>[];
  readonly value: V;
  readonly label: string;
  onChange(value: V, trigger: DOMRect): void;
};

export function Select<V extends string>(props: SelectProps<V>) {
  let trigger: HTMLElement | undefined;
  const frame = cursor({ behavior: 'frame' });

  const selected = () =>
    props.options.find((option) => option.value === props.value);

  return (
    <KSelect<SelectOption<V>>
      options={[...props.options]}
      optionValue="value"
      optionTextValue="label"
      value={selected()}
      disallowEmptySelection
      gutter={4}
      onChange={(option) => {
        if (option && trigger) {
          props.onChange(option.value, trigger.getBoundingClientRect());
        }
      }}
      itemComponent={(itemProps) => (
        <KSelect.Item
          item={itemProps.item}
          ref={cursor({ behavior: 'frame', padding: 2 })}
          class="flex cursor-default items-center justify-between gap-4 rounded px-2 py-1 text-sm text-foreground outline-none data-[highlighted]:bg-accent/20 data-[disabled]:opacity-50"
        >
          <KSelect.ItemLabel>{itemProps.item.rawValue.label}</KSelect.ItemLabel>
          <KSelect.ItemIndicator>
            <Check class="h-4 w-4" />
          </KSelect.ItemIndicator>
        </KSelect.Item>
      )}
    >
      <KSelect.Trigger
        ref={(element: HTMLElement) => {
          trigger = element;
          frame(element);
        }}
        aria-label={props.label}
        class="flex items-center gap-2 rounded border border-border bg-surface px-2 py-1 text-sm text-foreground"
      >
        <KSelect.Value<SelectOption<V>>>
          {(state) => state.selectedOption()?.label}
        </KSelect.Value>
        <KSelect.Icon>
          <ChevronDown class="h-4 w-4" />
        </KSelect.Icon>
      </KSelect.Trigger>
      <KSelect.Portal>
        <KSelect.Content class="z-50 min-w-(--kb-popper-anchor-width) rounded border border-border bg-surface p-1">
          <KSelect.Listbox class="outline-none" />
        </KSelect.Content>
      </KSelect.Portal>
    </KSelect>
  );
}
