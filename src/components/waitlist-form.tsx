import { submitWaitlistAction } from "@/app/actions";

type WaitlistFormProps = {
  productHandle?: string;
};

export function WaitlistForm({ productHandle }: WaitlistFormProps) {
  return (
    <form className="preorder-form" action={submitWaitlistAction}>
      <input type="hidden" name="source" value="homepage" />
      <input type="hidden" name="productHandle" value={productHandle ?? ""} />
      <label className="sr-only" htmlFor="email">
        Email address
      </label>
      <input
        id="email"
        name="email"
        type="email"
        placeholder="Email address"
        autoComplete="email"
        required
      />
      <button className="button button-solid" type="submit">
        Join waitlist
      </button>
    </form>
  );
}
