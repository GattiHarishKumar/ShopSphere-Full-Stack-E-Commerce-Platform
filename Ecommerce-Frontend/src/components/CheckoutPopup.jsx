import { Modal, Button } from "react-bootstrap";
import { Link } from "react-router-dom";

const CheckoutPopup = ({
  show,
  handleClose,
  cartItems,
  totalPrice,
  addresses,
  selectedAddressId,
  onSelectAddress,
  handleCheckout,
  isSubmitting,
  error,
}) => (
  <Modal show={show} onHide={isSubmitting ? undefined : handleClose} centered>
    <Modal.Header closeButton={!isSubmitting}>
      <Modal.Title>Review demo order</Modal.Title>
    </Modal.Header>
    <Modal.Body>
      <p>Review your items and delivery details. This demo does not collect payment.</p>
      {addresses.length > 0 ? (
        <label className="checkout-address-select">
          Deliver to
          <select
            className="form-select"
            value={selectedAddressId}
            onChange={(event) => onSelectAddress(event.target.value)}
          >
            {addresses.map((address) => (
              <option value={address.id} key={address.id}>
                {address.label} — {address.recipientName}, {address.city}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="notice notice-error" role="alert">
          Add a delivery address to your <Link to="/profile">profile</Link> before checkout.
        </p>
      )}
      <ul className="checkout-items">
        {cartItems.map((item) => (
          <li key={item.id}>
            <span>{item.name} × {item.quantity}</span>
            <strong>
              {new Intl.NumberFormat(undefined, {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0,
              }).format(Number(item.price) * item.quantity)}
            </strong>
          </li>
        ))}
      </ul>
      <p className="checkout-total"><strong>Total: {totalPrice}</strong></p>
      {error && <p role="alert" className="notice notice-error">{error}</p>}
    </Modal.Body>
    <Modal.Footer>
      <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
        Back to cart
      </Button>
      <Button
        variant="primary"
        onClick={handleCheckout}
        disabled={isSubmitting || addresses.length === 0}
      >
        {isSubmitting ? "Confirming…" : "Confirm demo order"}
      </Button>
    </Modal.Footer>
  </Modal>
);

export default CheckoutPopup;
