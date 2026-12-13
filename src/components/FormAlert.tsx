
type FormAlertProps = {
    message: string;
    type: "error" | "success";
};

function FormAlert({ message, type }: FormAlertProps) {

    if (!message) {
        return null;
    }

    return (
        <div
            className={`form-alert ${type}-message`}
            role={type === "error" ? "alert" : "status"}
        >
            {message}
        </div>
    );
}

export default FormAlert;
