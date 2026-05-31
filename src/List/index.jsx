import { useCallback, useEffect, useRef, useState } from "react";

const some = (values, matches) => {
    if (!values?.length) {
        return false;
    }
    for (let i = 0; i < values.length; i++) {
        const value = values[i];
        if (matches(value)) {
            return true;
        }
    }
    return false;
}
const someReverse = (values, matches) => {
    if (!values?.length) {
        return false;
    }
    for (let i = values.length - 1; i >= 0; i--) {
        const value = values[i];
        if (matches(value)) {
            return true;
        }
    }
    return false;
}
const Item = ({ data, renderRow }) => {
    return <>
        {renderRow({ element: data })}
    </>
}
function List({ data, renderRow, rowHeight = 40 }) {
    const refScroll = useRef();
    const refCenter = useRef();
    const refTop = useRef();
    const refBottom = useRef();
    const [target, setTarget] = useState({
        index: 0,
        top: 0,
        bottom: rowHeight * (data.length - 1)
    });
    const [isScrolling, setIsScrolling] = useState(false);
    const timeoutRef = useRef(null);

    const cnt = data.length;
    const cntElements = 10;
    const autoScroll = useCallback(() => {
        const rectScroll = refScroll.current.getBoundingClientRect();
        const rect = refCenter.current.getBoundingClientRect();
        //скролл в низ, ищем элемент, который по центру
        if (rectScroll.height / 2 > rect.top + rect.height) {
            let i = 1;
            let top = rect.height;
            const delta = rectScroll.height / 2 - rect.top;
            const flg = some(refBottom.current.children, (div) => {
                const h = div.offsetHeight;
                if (delta > top + h) {
                    i++;
                    top += h;
                    return false
                }
                else {
                    return true;
                }
            });
            if (!flg) {
                const _i = Math.ceil((delta - top) / rowHeight);
                i += _i;
                top += _i * rowHeight;
            }
            setTarget((t) => {
                if (t.index + i >= data.length - 1) {
                    return {
                        index: data.length - 1,
                        top: rowHeight * (data.length - 1),
                        bottom: 0
                    }
                }
                return {
                    index: t.index + i,
                    top: t.top + top,
                    bottom: t.bottom - i * rowHeight
                }
            });
        }
        else if (rectScroll.height / 2 < rect.top) {
            let i = 0;
            let top = 0;
            const delta = rectScroll.height / 2 - rect.top;
            const flg = someReverse(refTop.current.children, (div) => {
                const h = div.offsetHeight;
                i--;
                top -= h;
                if (delta > top) {
                    return true
                }
                else {
                    return false;
                }
            });
            if (!flg) {
                let _i = Math.ceil((top - delta) / rowHeight);
                i -= _i;
                top -= _i * rowHeight;
            }
            setTarget((t) => {
                if (t.index + i <= 0) {
                    return {
                        index: 0,
                        top: 0,
                        bottom: rowHeight * (data.length - 1)
                    }
                }
                return {
                    index: t.index + i,
                    top: t.top + top,
                    bottom: t.bottom - i * rowHeight
                }
            });
        }
    }, [refScroll, refCenter, refTop, refBottom]);

    const isFirstOrLast = target.index === 0 || target.index === data.length - 1;

    useEffect(() => {
        if (data.length && !isScrolling && isFirstOrLast) {
            const st = setTimeout(() => {
                requestAnimationFrame(autoScroll)
            }, 100);
            return () => clearTimeout(st);
        }
    }, [data, isFirstOrLast, refScroll, isScrolling, autoScroll]);

    const onScroll = useCallback((e) => {
        clearTimeout(timeoutRef.current);
        setIsScrolling(true);

        timeoutRef.current = setTimeout(() => {
            setIsScrolling(false);
        }, 150);

        requestAnimationFrame(autoScroll);

    }, [autoScroll]);

    return <div
        ref={refScroll}
        onScroll={onScroll}
        style={{ height: 600, width: 200, overflowY: 'auto', scrollBehavior: 'smooth' }}>
        <div
            style={{
                height: target.top,
                width: '100%',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                minHeight: 'fit-content',
                ...target.index <= cntElements && { maxHeight: 'fit-content' }
            }}>
            {target.index > cntElements && <div style={{ height: rowHeight, width: '100%' }} />}
            <div
                ref={refTop}
                style={{
                    width: '100%',
                    position: 'sticky',
                    bottom: 0
                }}>
                {data.slice(Math.max(0, target.index - cntElements), target.index)
                    .map(l => <Item
                        key={l.id}
                        data={l}
                        renderRow={renderRow} />)}
            </div>
        </div>
        <div ref={refCenter} >
            <Item
                key={data[target.index].id}
                data={data[target.index]}
                renderRow={renderRow} />
        </div>
        <div style={{
            height: target.bottom,
            width: '100%',
            position: 'relative'
        }}>
            <div
                ref={refBottom}
                style={{
                    width: '100%',
                    position: 'sticky',
                    top: 0
                }}>
                {data.slice(target.index + 1, target.index + 1 + cntElements).map(l => <Item
                    key={l.id}
                    data={l}
                    renderRow={renderRow} />)}
            </div>
            {target.index + cntElements < cnt && <div style={{ height: rowHeight, width: '100%' }} />}
        </div>
    </div>
}
export default List;