// StrictMode-friendly Droppable tbody wrapper for AntD Table
import React, { useEffect, useState } from 'react';
import { Droppable } from '@hello-pangea/dnd';

const DROPPABLE_ID = 'leaders';

const DroppableBody = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>((props, ref) => {
    // В dev/StrictMode Draggable может смонтироваться раньше — включим droppable на кадр позже
    const [enabled, setEnabled] = useState(false);
    useEffect(() => {
        const id = requestAnimationFrame(() => setEnabled(true));
        return () => cancelAnimationFrame(id);
    }, []);

    // Пока droppable не включён — рендерим обычный <tbody>, чтобы не ломать структуру таблицы
    if (!enabled) {
        return <tbody ref={ref as any} {...props} />;
    }

    return (
        <Droppable droppableId={DROPPABLE_ID}>
            {(provided) => {
                // комбинируем ref AntD и ref из dnd
                const combinedRef = (node: HTMLTableSectionElement | null) => {
                    provided.innerRef(node);
                    if (typeof ref === 'function') ref(node);
                    else if (ref)
                        (
                            ref as React.MutableRefObject<HTMLTableSectionElement | null>
                        ).current = node;
                };

                return (
                    <tbody
                        ref={combinedRef}
                        {...provided.droppableProps}
                        {...props}
                    >
                        {props.children}
                        {provided.placeholder}
                    </tbody>
                );
            }}
        </Droppable>
    );
});

export default DroppableBody;
