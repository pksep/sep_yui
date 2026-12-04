import { IRangeForDatePicker } from './interfaces/interfaces';

declare const _default: import('vue').DefineComponent<import('vue').ExtractPropTypes<{
    startDate: import('vue').PropType<Date | null>;
    endDate: import('vue').PropType<Date | null>;
    dataTestid: {
        type: import('vue').PropType<string>;
        default: string;
    };
    title: {
        type: import('vue').PropType<string>;
    };
    disabled: {
        type: import('vue').PropType<boolean>;
    };
    isRange: {
        type: import('vue').PropType<boolean>;
    };
    isSmall: {
        type: import('vue').PropType<boolean>;
    };
    range: {
        type: import('vue').PropType<IRangeForDatePicker>;
    };
    minDate: {
        type: import('vue').PropType<Date | null>;
    };
    locale: {
        type: import('vue').PropType<string>;
        default: string;
    };
    fromTodayTime: {
        type: import('vue').PropType<boolean>;
    };
    toLastTime: {
        type: import('vue').PropType<boolean>;
    };
    setDate: {
        type: import('vue').PropType<Date | null>;
    };
    initialAdditionalHours: {
        type: import('vue').PropType<number | null>;
    };
    isSelectTime: {
        type: import('vue').PropType<boolean>;
    };
    showTodayButton: {
        type: import('vue').PropType<boolean>;
    };
}>, {
    clear: () => void;
}, {}, {}, {}, import('vue').ComponentOptionsMixin, import('vue').ComponentOptionsMixin, {
    change: (value: IRangeForDatePicker) => void;
}, string, import('vue').PublicProps, Readonly<import('vue').ExtractPropTypes<{
    startDate: import('vue').PropType<Date | null>;
    endDate: import('vue').PropType<Date | null>;
    dataTestid: {
        type: import('vue').PropType<string>;
        default: string;
    };
    title: {
        type: import('vue').PropType<string>;
    };
    disabled: {
        type: import('vue').PropType<boolean>;
    };
    isRange: {
        type: import('vue').PropType<boolean>;
    };
    isSmall: {
        type: import('vue').PropType<boolean>;
    };
    range: {
        type: import('vue').PropType<IRangeForDatePicker>;
    };
    minDate: {
        type: import('vue').PropType<Date | null>;
    };
    locale: {
        type: import('vue').PropType<string>;
        default: string;
    };
    fromTodayTime: {
        type: import('vue').PropType<boolean>;
    };
    toLastTime: {
        type: import('vue').PropType<boolean>;
    };
    setDate: {
        type: import('vue').PropType<Date | null>;
    };
    initialAdditionalHours: {
        type: import('vue').PropType<number | null>;
    };
    isSelectTime: {
        type: import('vue').PropType<boolean>;
    };
    showTodayButton: {
        type: import('vue').PropType<boolean>;
    };
}>> & Readonly<{
    onChange?: ((value: IRangeForDatePicker) => any) | undefined;
}>, {
    dataTestid: string;
    locale: string;
}, {}, {}, {}, string, import('vue').ComponentProvideOptions, true, {}, any>;
export default _default;
