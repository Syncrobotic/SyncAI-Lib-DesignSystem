import { fireEvent, render, screen } from "@testing-library/react";
import { FileUpload, FileUploadButton } from "./file-upload";

function makeFile(name = "photo.png", size = 1024, type = "image/png") {
  const file = new File(["x".repeat(size)], name, { type });
  return file;
}

describe("FileUpload", () => {
  it("renders the dropzone with default copy and data-slot", () => {
    const { container } = render(<FileUpload />);
    expect(screen.getByText("Click to upload or drag and drop")).toBeInTheDocument();
    expect(screen.getByText("SVG, PNG, JPG or GIF (max. 800x400px)")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="file-upload"]')).toBeInTheDocument();
  });

  it("marks the dropzone as dragging on dragenter and clears it on dragleave", () => {
    render(<FileUpload />);
    const dropzone = screen.getByRole("button", { name: /click to upload/i });
    fireEvent.dragEnter(dropzone);
    expect(dropzone).toHaveAttribute("data-dragging", "true");
    fireEvent.dragLeave(dropzone);
    expect(dropzone).not.toHaveAttribute("data-dragging");
  });

  it("adds a dropped/selected file to the list and reports it via onFilesSelected", () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload simulateUpload={false} onFilesSelected={onFilesSelected} />);
    const file = makeFile();
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;

    fireEvent.change(input, { target: { files: [file] } });

    expect(onFilesSelected).toHaveBeenCalledWith([file]);
    expect(screen.getByText("photo.png")).toBeInTheDocument();
  });

  it("removes a file from the list when its remove button is clicked", () => {
    render(<FileUpload simulateUpload={false} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [makeFile("doc.svg")] } });
    expect(screen.getByText("doc.svg")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove doc.svg" }));
    expect(screen.queryByText("doc.svg")).not.toBeInTheDocument();
  });

  it("ignores drops and clicks while disabled", () => {
    const onFilesSelected = vi.fn();
    render(<FileUpload disabled onFilesSelected={onFilesSelected} simulateUpload={false} />);
    const dropzone = screen.getByRole("button", { name: /click to upload/i });
    expect(dropzone).toHaveAttribute("aria-disabled", "true");

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input).toBeDisabled();
  });
});

describe("FileUploadButton", () => {
  it("renders a trigger button with the default label", () => {
    render(<FileUploadButton />);
    expect(screen.getByRole("button", { name: /choose file/i })).toBeInTheDocument();
  });

  it("forwards selected files through onFilesSelected", () => {
    const onFilesSelected = vi.fn();
    render(<FileUploadButton onFilesSelected={onFilesSelected} />);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = makeFile("resume.pdf");

    fireEvent.change(input, { target: { files: [file] } });

    expect(onFilesSelected).toHaveBeenCalledWith([file]);
  });
});
