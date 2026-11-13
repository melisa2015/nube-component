import { useFontLoader } from "./useFontLoader";

type Props = {
    font: string;
    selected: boolean;
    onSelect(): void;
};

export function FontRow(props: Props) {
    useFontLoader(props.font);

    return (
        <div
            onClick={props.onSelect}
            style={{
                fontFamily: props.font,
                padding: 12,
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
            }}
        >
            <span>{props.font}</span>
            {props.selected && "✓"}
        </div>
    );

}