import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import '../styles/SortDropdown.css';

const sortOptions = [
  { value: 'default', labelKey: 'sort.default' },
  { value: 'price-asc', labelKey: 'sort.priceAsc' },
  { value: 'price-desc', labelKey: 'sort.priceDesc' },
  { value: 'name', labelKey: 'sort.name' },
];

function SortDropdown({ value, onChange }) {
  const { t } = useTranslation('products');
  const [isOpen, setIsOpen] = useState(false);

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);

  const menuId = useId();

  const selectedOption =
    sortOptions.find((option) => option.value === value) ||
    sortOptions[0];

  useEffect(() => {
    if (!isOpen) return;

    const selectedIndex = sortOptions.findIndex(
      (option) => option.value === value
    );

    optionRefs.current[
      selectedIndex >= 0 ? selectedIndex : 0
    ]?.focus();

    const handleOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      'pointerdown',
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsideClick
      );
    };
  }, [isOpen, value]);

  const selectOption = (nextValue) => {
    onChange(nextValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (!isOpen) {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp'
      ) {
        event.preventDefault();
        setIsOpen(true);
      }

      return;
    }

    if (event.key === 'Tab') {
      setIsOpen(false);
      return;
    }

    const currentIndex = optionRefs.current.indexOf(
      document.activeElement
    );

    let nextIndex;

    switch (event.key) {
      case 'ArrowDown':
        nextIndex = (currentIndex + 1) % sortOptions.length;
        break;

      case 'ArrowUp':
        nextIndex =
          (currentIndex - 1 + sortOptions.length) %
          sortOptions.length;
        break;

      case 'Home':
        nextIndex = 0;
        break;

      case 'End':
        nextIndex = sortOptions.length - 1;
        break;

      default:
        return;
    }

    event.preventDefault();
    optionRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className="lart-sort-dropdown"
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setIsOpen(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={`lart-sort-trigger ${
          isOpen ? 'is-open' : ''
        }`}
        aria-label={t('sort.ariaLabel', {
          value: t(selectedOption.labelKey),
        })}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() =>
          setIsOpen((previous) => !previous)
        }
      >
        <span>{t(selectedOption.labelKey)}</span>

        <i
          className="bi bi-chevron-down"
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id={menuId}
          className="lart-sort-menu"
          role="menu"
          aria-label={t('sort.menuLabel')}
        >
          {sortOptions.map((option, index) => {
            const isSelected = option.value === value;

            return (
              <button
                key={option.value}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                className={`lart-sort-option ${
                  isSelected ? 'is-selected' : ''
                }`}
                onClick={() =>
                  selectOption(option.value)
                }
              >
                <span>{t(option.labelKey)}</span>

                {isSelected && (
                  <i
                    className="bi bi-check2"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SortDropdown;