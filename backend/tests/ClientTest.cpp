#include "crm/domain/Client.hpp"

#include <cassert>
#include <stdexcept>

using namespace std;

int main()
{
    crm::Client client("client-1", "Comercio Norte", "seller-1");
    client.setEmail("contacto@comercio.com");
    client.setPhone("+54 11 5555-0101");
    client.setNeeds("Renovar equipamiento");

    assert(client.name() == "Comercio Norte");
    assert(client.email() == "contacto@comercio.com");
    assert(client.phone() == "+54 11 5555-0101");
    assert(client.needs() == "Renovar equipamiento");
    assert(client.assignedSellerId() == "seller-1");
    assert(client.isActive());

    client.setActive(false);
    assert(!client.isActive());

    bool emptyNameRejected = false;
    try {
        client.setName("");
    } catch (const invalid_argument&) {
        emptyNameRejected = true;
    }
    assert(emptyNameRejected);

    bool emptySellerRejected = false;
    try {
        crm::Client invalidClient("client-2", "Cliente", "");
    } catch (const invalid_argument&) {
        emptySellerRejected = true;
    }
    assert(emptySellerRejected);

    return 0;
}
